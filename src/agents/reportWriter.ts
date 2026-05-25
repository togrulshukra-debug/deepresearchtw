import type {
  AvoidEntry,
  BuyingGuideEntry,
  ComparisonTable,
  ParsedQuery,
  RankedProduct,
  ResearchReportPayload,
} from "@/lib/types";
import type { Agent } from "./context";

export interface ReportWriterInput {
  parsed: ParsedQuery;
  products: RankedProduct[];
  comparison: ComparisonTable;
}

/**
 * ReportWriterAgent — produce the final reader-facing buying report.
 *
 * Output is a fully-typed `ResearchReportPayload` suitable for direct
 * persistence and rendering. Title/summary/recommendation are deterministic
 * templates here; in production the LLM generates them with the products
 * passed as context (intent: "writeReport").
 */
export const reportWriterAgent: Agent<
  ReportWriterInput,
  ResearchReportPayload
> = async ({ parsed, products, comparison }, ctx) => {
  const top = products[0];
  const budget = products
    .slice()
    .find((p) => p.bestFor.includes("Best Budget")) ?? products[products.length - 1];
  const premium = products.slice().find((p) => p.bestFor.includes("Best Premium"));

  const title = buildTitle(parsed);
  const summary = buildSummary(parsed, products);
  const finalRecommendation = buildRecommendation(parsed, top);
  const buyingGuide = buildBuyingGuide(parsed, products);
  const avoid = buildAvoid(parsed, products);
  const confidenceScore = computeConfidence(parsed, products);

  const payload: ResearchReportPayload = {
    title,
    summary,
    finalRecommendation,
    confidenceScore,
    products,
    comparison,
    buyingGuide,
    avoid,
  };

  return ctx.llm.generateJSON<ResearchReportPayload>({
    system:
      "You write a clear, citation-backed product research report. Distinguish " +
      "facts (with sources) from review opinions and from agent recommendations. " +
      "Never invent specs or prices.",
    user: JSON.stringify({
      query: parsed.rawQuery,
      top: top?.name,
      budget: budget?.name,
      premium: premium?.name,
    }),
    intent: "writeReport",
    payload,
  });
};

function buildTitle(parsed: ParsedQuery): string {
  const cat = humanCategory(parsed.category);
  const budgetClause = parsed.budgetMax
    ? ` under ${formatBudget(parsed.budgetMax, parsed.budgetCurrency)}`
    : "";
  const useClause =
    parsed.useCases.length > 0 ? ` for ${parsed.useCases.join(" & ")}` : "";
  return `Best ${cat}${budgetClause}${useClause}`;
}

function buildSummary(parsed: ParsedQuery, products: RankedProduct[]): string {
  if (products.length === 0) {
    return "No products met the constraints. Consider relaxing budget or brand filters.";
  }
  const top = products[0];
  const cat = humanCategory(parsed.category);
  const budgetClause = parsed.budgetMax
    ? ` within a ${formatBudget(parsed.budgetMax, parsed.budgetCurrency)} budget`
    : "";
  return (
    `Across ${products.length} shortlisted ${cat}${budgetClause}, the ` +
    `${top.name} ranks first with a score of ${top.score}/100. ` +
    `Rankings are grounded in ${products.reduce((s, p) => s + p.sources.length, 0)} ` +
    `cited sources from manufacturer pages and reputable reviewers.`
  );
}

function buildRecommendation(parsed: ParsedQuery, top?: RankedProduct): string {
  if (!top) return "No clear recommendation could be made from the available data.";
  return (
    `For "${parsed.rawQuery.trim()}", the top pick is the ${top.name} (${top.brand}). ` +
    `${top.reasoning} Other shortlisted options remain strong depending on priorities — ` +
    `see the comparison table and the "What to buy depending on your needs" section below.`
  );
}

function buildBuyingGuide(
  parsed: ParsedQuery,
  products: RankedProduct[],
): BuyingGuideEntry[] {
  if (products.length === 0) return [];
  const guide: BuyingGuideEntry[] = [];

  const overall = products.find((p) => p.bestFor.includes("Best Overall")) ?? products[0];
  guide.push({
    audience: "If you want the best overall",
    pick: overall.name,
    why: overall.reasoning,
  });

  const budget = products.find((p) => p.bestFor.includes("Best Budget"));
  if (budget && budget.name !== overall.name) {
    guide.push({
      audience: "If you're on a tight budget",
      pick: budget.name,
      why: `Most affordable in the shortlist at ${budget.priceRange}. ${budget.reasoning}`,
    });
  }

  const premium = products.find((p) => p.bestFor.includes("Best Premium"));
  if (premium && premium.name !== overall.name) {
    guide.push({
      audience: "If you want premium with no compromise",
      pick: premium.name,
      why: `Top-tier option at ${premium.priceRange}. ${premium.reasoning}`,
    });
  }

  // Use-case oriented picks.
  for (const uc of parsed.useCases) {
    const pick = products.find((p) =>
      p.bestFor.some((b) => b.toLowerCase().includes(uc)),
    );
    if (pick && !guide.some((g) => g.pick === pick.name)) {
      guide.push({
        audience: `If your priority is ${uc}`,
        pick: pick.name,
        why: pick.reasoning,
      });
    }
  }

  return guide;
}

function buildAvoid(parsed: ParsedQuery, products: RankedProduct[]): AvoidEntry[] {
  const avoid: AvoidEntry[] = [];

  // Surface products explicitly asked to avoid.
  for (const blocked of parsed.brandBlock) {
    avoid.push({
      name: `${blocked} models`,
      reason: "User asked to avoid this brand.",
    });
  }

  // Surface products that fall noticeably below the others (score < 55).
  for (const p of products) {
    if (p.score < 55) {
      avoid.push({
        name: p.name,
        reason: `Scored ${p.score}/100 against your needs — ${p.reasoning}`,
      });
    }
  }

  return avoid;
}

function computeConfidence(parsed: ParsedQuery, products: RankedProduct[]): number {
  if (products.length === 0) return 0;
  const parseConf = parsed.confidence;
  const sourceCoverage =
    products.reduce((s, p) => s + Math.min(p.sources.length, 3), 0) /
    (products.length * 3);
  const productConf = sourceCoverage * 100;
  return Math.round(parseConf * 0.5 + productConf * 0.5);
}

function humanCategory(c: string): string {
  switch (c) {
    case "wireless-earbuds":
      return "wireless earbuds";
    case "laptops":
      return "laptops";
    case "open-ear":
      return "open-ear earbuds";
    case "phones":
      return "phones";
    case "monitors":
      return "monitors";
    case "cameras":
      return "cameras";
    case "keyboards":
      return "keyboards";
    case "headphones":
      return "headphones";
    default:
      return "products";
  }
}

function formatBudget(amount: number, currency?: string): string {
  switch (currency) {
    case "GBP":
      return `£${amount}`;
    case "EUR":
      return `€${amount}`;
    case "USD":
    default:
      return `$${amount}`;
  }
}
