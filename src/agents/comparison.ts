import type {
  ComparisonTable,
  ExtractedProduct,
  ParsedQuery,
} from "@/lib/types";
import type { Agent } from "./context";

export interface ComparisonInput {
  parsed: ParsedQuery;
  products: ExtractedProduct[];
}

/**
 * ComparisonAgent — build a side-by-side comparison table for the product
 * shortlist, picking the most relevant spec dimensions for the category.
 */
export const comparisonAgent: Agent<ComparisonInput, ComparisonTable> = async (
  { parsed, products },
  ctx,
) => {
  // Determine the most-frequent spec keys across all products, but always
  // surface "Price" first.
  const keyCounts = new Map<string, number>();
  for (const p of products) {
    for (const k of Object.keys(p.keySpecs)) {
      keyCounts.set(k, (keyCounts.get(k) ?? 0) + 1);
    }
  }

  const preferredOrder = preferredSpecOrder(parsed.category);
  const sortedKeys = [...keyCounts.entries()]
    .sort((a, b) => {
      const ai = preferredOrder.indexOf(a[0]);
      const bi = preferredOrder.indexOf(b[0]);
      if (ai >= 0 && bi >= 0) return ai - bi;
      if (ai >= 0) return -1;
      if (bi >= 0) return 1;
      return b[1] - a[1];
    })
    .map(([k]) => k)
    .slice(0, 5);

  const columns = ["Price", ...sortedKeys];
  const rows = products.map((p) => ({
    product: p.name,
    values: {
      Price: p.priceRange,
      ...Object.fromEntries(
        sortedKeys.map((k) => [k, p.keySpecs[k] ?? "—"]),
      ),
    },
  }));

  const table: ComparisonTable = { columns, rows };

  return ctx.llm.generateJSON<ComparisonTable>({
    system:
      "You build a comparison table comparing the shortlist on the most relevant spec dimensions.",
    user: JSON.stringify({ category: parsed.category, productCount: products.length }),
    intent: "buildComparison",
    payload: table,
  });
};

function preferredSpecOrder(category: string): string[] {
  switch (category) {
    case "wireless-earbuds":
    case "open-ear":
      return ["ANC", "Battery", "Codecs", "Water Resistance", "Weight"];
    case "laptops":
      return ["CPU", "GPU", "RAM", "Display", "Battery", "Weight"];
    default:
      return [];
  }
}
