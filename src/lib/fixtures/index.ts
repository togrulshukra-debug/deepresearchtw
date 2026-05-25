import { earbudsFixtures } from "./earbuds";
import { laptopsFixtures } from "./laptops";
import type { ExtractedProduct } from "@/lib/types";

export interface CategoryFixture {
  category: string;
  keywords: string[];
  products: ExtractedProduct[];
}

export const CATEGORY_FIXTURES: CategoryFixture[] = [
  {
    category: "wireless-earbuds",
    keywords: [
      "earbud",
      "earbuds",
      "earphone",
      "earphones",
      "in-ear",
      "airpod",
      "airpods",
      "buds",
      "tws",
      "true wireless",
    ],
    products: earbudsFixtures,
  },
  {
    category: "laptops",
    keywords: [
      "laptop",
      "laptops",
      "macbook",
      "ultrabook",
      "notebook",
      "thinkpad",
      "xps",
      "framework",
      "chromebook",
    ],
    products: laptopsFixtures,
  },
];

/**
 * Pick the best-matching category fixture for a given query.
 * Falls back to earbuds if no keyword matches (since the user asked for an
 * MVP demo experience that always returns *something* useful).
 */
export function pickFixture(rawQuery: string): CategoryFixture {
  const q = rawQuery.toLowerCase();
  let best: { fixture: CategoryFixture; score: number } | null = null;
  for (const fixture of CATEGORY_FIXTURES) {
    const score = fixture.keywords.reduce(
      (acc, kw) => acc + (q.includes(kw) ? 1 : 0),
      0,
    );
    if (!best || score > best.score) best = { fixture, score };
  }
  if (!best || best.score === 0) {
    return CATEGORY_FIXTURES[0];
  }
  return best.fixture;
}

export { earbudsFixtures, laptopsFixtures };
