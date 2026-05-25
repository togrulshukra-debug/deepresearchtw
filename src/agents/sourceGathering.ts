import type { CandidateProduct, ParsedQuery, SourceRef } from "@/lib/types";
import type { Agent } from "./context";
import { pickFixture } from "@/lib/fixtures";

export interface SourceGatheringInput {
  parsed: ParsedQuery;
  candidates: CandidateProduct[];
}

export type SourceMap = Record<string, SourceRef[]>; // keyed by product name

/**
 * SourceGatheringAgent — collect 2-4 reputable source URLs for each candidate.
 *
 * MVP: looks each candidate up in the fixture and returns its `sources` list,
 * issuing a representative `search` call so the audit log shows what would
 * have happened in production.
 */
export const sourceGatheringAgent: Agent<SourceGatheringInput, SourceMap> =
  async ({ parsed, candidates }, ctx) => {
    const fixture = pickFixture(parsed.rawQuery);
    const out: SourceMap = {};

    for (const cand of candidates) {
      // representative search per candidate
      await ctx.search.search(`${cand.name} review`, { limit: 4 });

      const fixtureProduct = fixture.products.find(
        (p) => p.name === cand.name,
      );
      out[cand.name] = fixtureProduct?.sources ?? [];
    }

    return out;
  };
