import type {
  ExtractedProduct,
  ParsedQuery,
  RankedProduct,
} from "@/lib/types";
import type { Agent } from "./context";

export interface RankingInput {
  parsed: ParsedQuery;
  products: ExtractedProduct[];
}

/**
 * RankingAgent — score and rank each shortlisted product against the user's
 * needs, producing a numeric score (0-100), ranked order, badges, and
 * human-readable reasoning per product.
 */
export const rankingAgent: Agent<RankingInput, RankedProduct[]> = async (
  { parsed, products },
  ctx,
) => {
  const scored: RankedProduct[] = products.map((p) => {
    const { score, badges, reasoning } = scoreProduct(parsed, p);
    return {
      ...p,
      bestFor: dedupe([...p.bestFor, ...badges]),
      score,
      rank: 0, // assigned after sort
      reasoning,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  scored.forEach((p, i) => (p.rank = i + 1));

  // Promote at most one of each "Best Overall", "Best Budget", "Best Premium".
  if (scored.length > 0) {
    addBadgeIfMissing(scored[0], "Best Overall");
  }
  const cheapest = [...scored].sort((a, b) =>
    parsePriceMid(a.priceRange) - parsePriceMid(b.priceRange),
  )[0];
  if (cheapest) addBadgeIfMissing(cheapest, "Best Budget");
  const priciest = [...scored].sort(
    (a, b) => parsePriceMid(b.priceRange) - parsePriceMid(a.priceRange),
  )[0];
  if (priciest && priciest.name !== cheapest?.name)
    addBadgeIfMissing(priciest, "Best Premium");

  return ctx.llm.generateJSON<RankedProduct[]>({
    system:
      "You rank products against the user's needs and assign badges. " +
      "Never invent specs; only justify rankings using data already on the products.",
    user: JSON.stringify({ parsed, count: products.length }),
    intent: "rankProducts",
    payload: scored,
  });
};

function scoreProduct(
  parsed: ParsedQuery,
  p: ExtractedProduct,
): { score: number; badges: string[]; reasoning: string } {
  let score = 60; // baseline
  const reasons: string[] = [];
  const badges: string[] = [];

  // Use-case alignment via existing bestFor tags.
  const tagsLower = p.bestFor.map((b) => b.toLowerCase());
  for (const uc of parsed.useCases) {
    if (tagsLower.some((t) => t.includes(uc))) {
      score += 8;
      reasons.push(`Strong fit for ${uc}.`);
    }
  }

  // Must-haves alignment.
  const specsBlob = (
    Object.values(p.keySpecs).join(" ") +
    " " +
    p.pros.join(" ")
  ).toLowerCase();
  for (const mh of parsed.mustHaves) {
    if (specsBlob.includes(mh.toLowerCase().split(" ")[0])) {
      score += 5;
      reasons.push(`Has ${mh}.`);
    }
  }

  // Brand allowance bonus / block penalty.
  if (parsed.brandAllow.includes(p.brand)) {
    score += 4;
    reasons.push(`Matches brand preference (${p.brand}).`);
  }
  if (parsed.brandBlock.includes(p.brand)) {
    score -= 30;
    reasons.push(`User asked to avoid ${p.brand}.`);
  }

  // Budget penalty if priced above the budget upper bound.
  const upper = parsePriceUpper(p.priceRange);
  if (parsed.budgetMax && upper && upper > parsed.budgetMax * 1.1) {
    score -= 12;
    reasons.push(`Above stated budget (${parsed.budgetMax}).`);
  } else if (parsed.budgetMax && upper && upper <= parsed.budgetMax) {
    score += 4;
    reasons.push(`Comfortably within budget.`);
  }

  // Source-grounded boost: more sources => more confidence.
  if (p.sources.length >= 3) score += 3;

  score = clamp(Math.round(score), 0, 100);

  return {
    score,
    badges,
    reasoning:
      reasons.length > 0
        ? reasons.join(" ")
        : `Solid all-rounder for ${parsed.category}.`,
  };
}

function parsePriceUpper(s: string): number | null {
  const matches = [...s.matchAll(/(\d[\d,]+)/g)].map((m) =>
    parseInt(m[1].replace(/,/g, ""), 10),
  );
  if (matches.length === 0) return null;
  return Math.max(...matches);
}

function parsePriceMid(s: string): number {
  const matches = [...s.matchAll(/(\d[\d,]+)/g)].map((m) =>
    parseInt(m[1].replace(/,/g, ""), 10),
  );
  if (matches.length === 0) return Number.POSITIVE_INFINITY;
  return matches.reduce((a, b) => a + b, 0) / matches.length;
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function dedupe<T>(xs: T[]): T[] {
  return Array.from(new Set(xs));
}

function addBadgeIfMissing(p: RankedProduct, badge: string) {
  if (!p.bestFor.includes(badge)) p.bestFor = [badge, ...p.bestFor];
}
