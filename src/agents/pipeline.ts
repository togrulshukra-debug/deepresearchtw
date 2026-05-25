import "server-only";
import { prisma } from "@/lib/db";
import type {
  ParsedQuery,
  PipelineStage,
  ProgressEvent,
  ResearchReportPayload,
} from "@/lib/types";
import { MockLLMClient, type LLMClient } from "@/services/llm";
import { MockWebSearchClient, type WebSearchClient } from "@/services/web-search";

import { queryUnderstandingAgent } from "./queryUnderstanding";
import { clarificationAgent } from "./clarification";
import { productDiscoveryAgent } from "./productDiscovery";
import { sourceGatheringAgent } from "./sourceGathering";
import { productExtractionAgent } from "./productExtraction";
import { comparisonAgent } from "./comparison";
import { rankingAgent } from "./ranking";
import { reportWriterAgent } from "./reportWriter";

import type { PipelineCtx } from "./context";

interface RunOptions {
  llm?: LLMClient;
  search?: WebSearchClient;
}

/**
 * Build the default pipeline context. Real implementations of LLM and
 * WebSearch can be injected in tests or by API routes that want to swap in
 * Vercel AI SDK + Tavily/Exa.
 */
export function buildContext(
  reportId: string | null,
  opts: RunOptions = {},
): PipelineCtx {
  const llm = opts.llm ?? new MockLLMClient();
  const search = opts.search ?? new MockWebSearchClient();

  return {
    llm,
    search,
    emit: async (event) => {
      if (!reportId) return;
      try {
        const existing = await prisma.researchReport.findUnique({
          where: { id: reportId },
          select: { progress: true },
        });
        const events = Array.isArray(existing?.progress)
          ? (existing!.progress as unknown as ProgressEvent[])
          : [];
        events.push(event);
        await prisma.researchReport.update({
          where: { id: reportId },
          data: { progress: events as unknown as object[] },
        });
      } catch (e) {
        // Progress persistence is best-effort — never block the pipeline.
        console.warn("[pipeline] failed to persist progress event", e);
      }
    },
  };
}

/**
 * Run the full research pipeline for a previously-created `UserQuery` +
 * `ResearchReport(pending)` pair. On completion the report is marked
 * `completed` with all related Product/ProductSource/ProductComparison
 * rows persisted.
 */
export async function runPipeline(
  queryId: string,
  reportId: string,
  opts: RunOptions = {},
): Promise<{ ok: true } | { ok: false; error: string }> {
  const ctx = buildContext(reportId, opts);

  await prisma.researchReport.update({
    where: { id: reportId },
    data: { status: "running", progress: [] },
  });

  try {
    const userQuery = await prisma.userQuery.findUniqueOrThrow({
      where: { id: queryId },
    });

    // 1. Query understanding
    const parsed = await runStage(ctx, "understanding", () =>
      queryUnderstandingAgent({ rawQuery: userQuery.query }, ctx),
    );

    await prisma.userQuery.update({
      where: { id: queryId },
      data: {
        category: parsed.category,
        budget: parsed.budgetMax ?? null,
        currency: parsed.budgetCurrency ?? null,
        region: parsed.region,
        useCase: parsed.useCases.join(", ") || null,
        rawParse: parsed as unknown as object,
      },
    });

    // 2. Clarification (informational — UI presents these optionally)
    await runStage(ctx, "clarification", () =>
      clarificationAgent(parsed, ctx),
    );

    // 3. Product discovery
    const candidates = await runStage(ctx, "discovery", () =>
      productDiscoveryAgent(parsed, ctx),
    );

    // 4. Source gathering
    const sourceMap = await runStage(ctx, "sources", () =>
      sourceGatheringAgent({ parsed, candidates }, ctx),
    );

    // 5. Product extraction
    const extracted = await runStage(ctx, "extraction", () =>
      productExtractionAgent({ parsed, candidates, sourceMap }, ctx),
    );

    // 6. Ranking (before comparison so the table reflects ranked order)
    const ranked = await runStage(ctx, "ranking", () =>
      rankingAgent({ parsed, products: extracted }, ctx),
    );

    // 7. Comparison
    const comparison = await runStage(ctx, "comparison", () =>
      comparisonAgent({ parsed, products: ranked }, ctx),
    );

    // 8. Report writer
    const payload = await runStage(ctx, "report", () =>
      reportWriterAgent({ parsed, products: ranked, comparison }, ctx),
    );

    await persistReport(reportId, payload);

    await prisma.researchReport.update({
      where: { id: reportId },
      data: { status: "completed" },
    });

    await ctx.emit({
      stage: "report",
      status: "done",
      at: new Date().toISOString(),
      message: "Report ready",
      data: { reportId },
    });

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await ctx.emit({
      stage: "error",
      status: "error",
      at: new Date().toISOString(),
      message,
    });
    await prisma.researchReport
      .update({
        where: { id: reportId },
        data: { status: "failed" },
      })
      .catch(() => undefined);
    return { ok: false, error: message };
  }
}

async function runStage<T>(
  ctx: PipelineCtx,
  stage: PipelineStage,
  fn: () => Promise<T>,
): Promise<T> {
  await ctx.emit({
    stage,
    status: "started",
    at: new Date().toISOString(),
  });
  const result = await fn();
  await ctx.emit({
    stage,
    status: "done",
    at: new Date().toISOString(),
  });
  return result;
}

async function persistReport(
  reportId: string,
  payload: ResearchReportPayload,
): Promise<void> {
  // Update the report shell with finalised text + JSON columns.
  await prisma.researchReport.update({
    where: { id: reportId },
    data: {
      title: payload.title,
      summary: payload.summary,
      finalRecommendation: payload.finalRecommendation,
      confidenceScore: payload.confidenceScore,
      buyingGuide: payload.buyingGuide as unknown as object[],
      avoid: payload.avoid as unknown as object[],
    },
  });

  // Wipe any stale children (idempotent re-runs).
  await prisma.product.deleteMany({ where: { reportId } });
  await prisma.productComparison.deleteMany({ where: { reportId } });

  // Insert ranked products + their sources.
  for (const p of payload.products) {
    await prisma.product.create({
      data: {
        reportId,
        name: p.name,
        brand: p.brand,
        category: p.category,
        priceRange: p.priceRange,
        imageUrl: p.imageUrl ?? null,
        productUrl: p.productUrl ?? null,
        rank: p.rank,
        score: p.score,
        pros: p.pros,
        cons: p.cons,
        keySpecs: p.keySpecs as unknown as object,
        bestFor: p.bestFor,
        reasoning: p.reasoning,
        sources: {
          create: p.sources.map((s) => ({
            sourceTitle: s.title,
            sourceUrl: s.url,
            sourceType: s.type,
            extractedClaim: s.extractedClaim,
          })),
        },
      },
    });
  }

  await prisma.productComparison.create({
    data: {
      reportId,
      comparisonJson: payload.comparison as unknown as object,
    },
  });
}

// Re-export ParsedQuery for convenience in API routes.
export type { ParsedQuery };
