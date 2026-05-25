import type { CandidateProduct, ParsedQuery } from "@/lib/types";
import type { Agent } from "./context";
import { pickFixture } from "@/lib/fixtures";

/**
 * ProductDiscoveryAgent — generate candidate products to research.
 *
 * MVP path: pick the right category fixture and apply user constraints
 * (brand allow/block). In production this stage would:
 *   1. Run web searches like "best <category> 2026", "best <category> for <use case>"
 *   2. Aggregate candidate names from the SERPs and reviewer roundups
 *   3. Pass the candidate list to the LLM for de-duplication and shortlisting
 */
export const productDiscoveryAgent: Agent<ParsedQuery, CandidateProduct[]> =
  async (parsed, ctx) => {
    // 1. Run a representative web search to back up the candidate list.
    await ctx.search.search(`best ${parsed.category} 2026`, { limit: 8 });
    if (parsed.useCases.length > 0) {
      await ctx.search.search(
        `best ${parsed.category} for ${parsed.useCases[0]}`,
        { limit: 6 },
      );
    }

    // 2. Build candidate list from fixtures.
    const fixture = pickFixture(parsed.rawQuery);

    let candidates = fixture.products.map<CandidateProduct>((p) => ({
      name: p.name,
      brand: p.brand,
      category: p.category,
      estimatedPriceRange: p.priceRange,
    }));

    // 3. Apply brand filters if the user gave any.
    if (parsed.brandBlock.length > 0) {
      candidates = candidates.filter(
        (c) => !parsed.brandBlock.includes(c.brand),
      );
    }
    if (parsed.brandAllow.length > 0) {
      const allowed = candidates.filter((c) =>
        parsed.brandAllow.includes(c.brand),
      );
      // Only narrow if user-selected brands actually appear in the catalog.
      if (allowed.length >= 2) candidates = allowed;
    }

    // 4. Apply budget filter (price range upper bound).
    if (parsed.budgetMax) {
      candidates = candidates.filter((c) => {
        const upper = parsePriceUpperBound(c.estimatedPriceRange);
        return upper === null || upper <= parsed.budgetMax! * 1.15; // 15% wiggle
      });
    }

    // 5. Always keep at least 3 candidates so the report is useful.
    if (candidates.length < 3) {
      candidates = fixture.products.map<CandidateProduct>((p) => ({
        name: p.name,
        brand: p.brand,
        category: p.category,
        estimatedPriceRange: p.priceRange,
      }));
    }

    return ctx.llm.generateJSON<CandidateProduct[]>({
      system:
        "You shortlist 3-7 candidate products for product research. " +
        "Always respect the user's stated brand and budget constraints.",
      user: JSON.stringify(parsed),
      intent: "discoverProducts",
      payload: candidates.slice(0, 7),
    });
  };

/** Parse the upper bound of a price-range string like "$249 / £229" or "$1,099 / £1,099". */
function parsePriceUpperBound(range?: string): number | null {
  if (!range) return null;
  const matches = [...range.matchAll(/(\d[\d,]+)/g)].map((m) =>
    parseInt(m[1].replace(/,/g, ""), 10),
  );
  if (matches.length === 0) return null;
  return Math.max(...matches);
}
