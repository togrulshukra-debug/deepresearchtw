import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { runPipeline } from "@/agents/pipeline";
import { getOrCreateSessionId } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  query: z.string().min(5).max(500),
});

/**
 * POST /api/research/run
 * Body: { query: string }
 *
 * Creates the UserQuery + ResearchReport(pending), returns the ids
 * immediately, and runs the pipeline asynchronously (best-effort fire-and-forget
 * since the mocked pipeline finishes in ~1-2s on serverless cold-start).
 *
 * The client navigates to /research/[queryId] which polls
 * /api/research/status/[queryId] until the report is `completed`.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Ensure the requester has a session so they can save reports later.
  await getOrCreateSessionId();

  // Create UserQuery + linked ResearchReport(pending) atomically.
  const userQuery = await prisma.userQuery.create({
    data: { query: parsed.data.query },
  });
  const report = await prisma.researchReport.create({
    data: {
      queryId: userQuery.id,
      title: "Researching...",
      summary: "",
      finalRecommendation: "",
      confidenceScore: 0,
      status: "pending",
    },
  });

  // Kick off the pipeline. We deliberately await it for the MVP (the mock
  // pipeline is fast). Once real LLM calls are wired we'll switch to
  // a background worker (Inngest / Trigger.dev / Upstash QStash).
  // Errors inside the pipeline are caught and persisted as `status=failed`,
  // so we don't surface them here.
  await runPipeline(userQuery.id, report.id).catch((err) => {
    console.error("[api/research/run] pipeline crashed", err);
  });

  return NextResponse.json({
    queryId: userQuery.id,
    reportId: report.id,
  });
}
