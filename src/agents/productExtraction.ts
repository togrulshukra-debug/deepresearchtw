import type {
  CandidateProduct,
  ExtractedProduct,
  ParsedQuery,
} from "@/lib/types";
import type { SourceMap } from "./sourceGathering";
import type { Agent } from "./context";
import { pickFixture } from "@/lib/fixtures";

export interface ExtractionInput {
  parsed: ParsedQuery;
  candidates: CandidateProduct[];
  sourceMap: SourceMap;
}

/**
 * ProductExtractionAgent — turn each candidate's raw sources into a structured
 * ExtractedProduct (specs, pros/cons, price, etc.).
 *
 * In production each source page is fetched via `ctx.search.fetchPage`, the
 * text is summarised and structured by the LLM (`intent: "extractProduct"`),
 * and conflicting facts are surfaced.
 *
 * In MVP we read the fixture directly but still route through `ctx.llm` so
 * the call shape matches production.
 */
export const productExtractionAgent: Agent<
  ExtractionInput,
  ExtractedProduct[]
> = async ({ parsed, candidates, sourceMap }, ctx) => {
  const fixture = pickFixture(parsed.rawQuery);
  const out: ExtractedProduct[] = [];

  for (const cand of candidates) {
    const fixtureProduct = fixture.products.find((p) => p.name === cand.name);
    if (!fixtureProduct) continue;

    // Use fixture as the "ground truth" — but layer on the freshly gathered
    // source map so we can demonstrate the data flow.
    const merged: ExtractedProduct = {
      ...fixtureProduct,
      sources: sourceMap[cand.name] ?? fixtureProduct.sources,
    };

    const extracted = await ctx.llm.generateJSON<ExtractedProduct>({
      system:
        "You extract structured ExtractedProduct JSON from a candidate's source pages. " +
        "Never invent specs or pros/cons — every claim must be grounded in a source.",
      user: cand.name,
      intent: "extractProduct",
      payload: merged,
    });

    out.push(extracted);
  }

  return out;
};
