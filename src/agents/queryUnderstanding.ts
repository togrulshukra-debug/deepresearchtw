import type { ParsedQuery, Currency, Region } from "@/lib/types";
import type { Agent } from "./context";
import { CATEGORY_FIXTURES } from "@/lib/fixtures";

const CURRENCY_SYMBOLS: Record<string, Currency> = {
  $: "USD",
  USD: "USD",
  "£": "GBP",
  GBP: "GBP",
  "€": "EUR",
  EUR: "EUR",
};

const REGION_KEYWORDS: Record<Region, string[]> = {
  US: ["us", "usa", "united states", "america", "$"],
  UK: ["uk", "britain", "british", "england", "£"],
  EU: ["eu", "europe", "european", "germany", "france", "spain", "€"],
  GLOBAL: [],
};

const USE_CASE_KEYWORDS: Record<string, string[]> = {
  calls: ["call", "calls", "calling", "meeting", "meetings", "zoom", "teams"],
  gym: ["gym", "workout", "fitness", "running", "exercise"],
  travel: ["travel", "commute", "commuting", "plane", "flight"],
  music: ["music", "audiophile", "listening", "audio quality"],
  gaming: ["gaming", "game", "fps", "esports"],
  "video editing": ["video edit", "editing", "premiere", "davinci", "final cut"],
  university: ["university", "college", "student", "school", "study"],
  productivity: ["work", "office", "productivity", "business"],
  programming: ["coding", "developer", "programming", "code"],
};

/**
 * QueryUnderstandingAgent — extract category, budget, region, use cases,
 * must-haves, and brand allow/block lists from a free-text query.
 *
 * Implementation: heuristic parsing first (cheap, deterministic), then the
 * LLM is asked to confirm the parse via `generateJSON` with intent
 * `parseQuery`. The mock LLM simply returns whatever payload we built.
 */
export const queryUnderstandingAgent: Agent<{ rawQuery: string }, ParsedQuery> =
  async ({ rawQuery }, ctx) => {
    const lower = rawQuery.toLowerCase();

    const category = detectCategory(lower);
    const { budgetMax, budgetCurrency } = detectBudget(rawQuery);
    const region = detectRegion(lower, budgetCurrency);
    const useCases = detectUseCases(lower);
    const mustHaves = detectMustHaves(lower);
    const { brandAllow, brandBlock } = detectBrands(lower);

    const heuristicParse: ParsedQuery = {
      rawQuery,
      category,
      budgetMax,
      budgetCurrency,
      region,
      useCases,
      mustHaves,
      brandAllow,
      brandBlock,
      confidence: scoreConfidence({
        category,
        budgetMax,
        useCases,
      }),
    };

    return ctx.llm.generateJSON<ParsedQuery>({
      system:
        "You parse product-research queries into structured ParsedQuery JSON. " +
        "Never invent constraints the user did not state.",
      user: rawQuery,
      intent: "parseQuery",
      payload: heuristicParse,
    });
  };

function detectCategory(q: string): string {
  for (const f of CATEGORY_FIXTURES) {
    if (f.keywords.some((kw) => q.includes(kw))) return f.category;
  }
  // generic mapping for non-fixture categories
  if (/\bphone(s)?\b|smartphone|iphone|pixel|galaxy/.test(q)) return "phones";
  if (/\bmonitor(s)?\b|display/.test(q)) return "monitors";
  if (/\bcamera(s)?\b|mirrorless|dslr/.test(q)) return "cameras";
  if (/\bkeyboard(s)?\b|mechanical/.test(q)) return "keyboards";
  if (/\bheadphone(s)?\b|over-ear|on-ear/.test(q)) return "headphones";
  return "general";
}

function detectBudget(q: string): {
  budgetMax?: number;
  budgetCurrency?: Currency;
} {
  const m = q.match(/(\$|£|€|USD|GBP|EUR)\s?(\d{2,5})(?:\s?[kK])?/);
  if (!m) {
    const altMatch = q.match(
      /(?:under|below|less than|max|maximum|up to)\s+(\$|£|€)?\s?(\d{2,5})/i,
    );
    if (!altMatch) return {};
    return {
      budgetMax: parseInt(altMatch[2], 10),
      budgetCurrency: CURRENCY_SYMBOLS[altMatch[1] ?? "$"],
    };
  }
  const sym = m[1] ?? "$";
  return {
    budgetMax: parseInt(m[2], 10),
    budgetCurrency: CURRENCY_SYMBOLS[sym] ?? "USD",
  };
}

function detectRegion(q: string, currency?: Currency): Region {
  for (const [region, keywords] of Object.entries(REGION_KEYWORDS) as [
    Region,
    string[],
  ][]) {
    if (keywords.some((kw) => q.includes(kw))) return region;
  }
  if (currency === "GBP") return "UK";
  if (currency === "EUR") return "EU";
  if (currency === "USD") return "US";
  return "GLOBAL";
}

function detectUseCases(q: string): string[] {
  const out: string[] = [];
  for (const [label, keywords] of Object.entries(USE_CASE_KEYWORDS)) {
    if (keywords.some((kw) => q.includes(kw))) out.push(label);
  }
  return out;
}

function detectMustHaves(q: string): string[] {
  const features: string[] = [];
  if (/\banc\b|noise.?cancel/.test(q)) features.push("active noise cancelling");
  if (/\bipx\d|water.?proof|sweat.?proof/.test(q)) features.push("water resistance");
  if (/wireless charging|qi/.test(q)) features.push("wireless charging");
  if (/long battery|all.?day battery|battery life/.test(q)) features.push("long battery");
  if (/oled/.test(q)) features.push("OLED display");
  if (/touchscreen|touch screen/.test(q)) features.push("touchscreen");
  if (/usb.?c|thunderbolt/.test(q)) features.push("USB-C / Thunderbolt");
  return features;
}

function detectBrands(q: string): { brandAllow: string[]; brandBlock: string[] } {
  const brands = [
    "Apple",
    "Sony",
    "Bose",
    "Samsung",
    "Google",
    "Sennheiser",
    "Technics",
    "Shokz",
    "EarFun",
    "Dell",
    "Lenovo",
    "HP",
    "ASUS",
    "Framework",
    "Microsoft",
    "Razer",
  ];
  const brandAllow: string[] = [];
  const brandBlock: string[] = [];
  for (const b of brands) {
    if (q.includes(b.toLowerCase())) brandAllow.push(b);
  }
  // crude block detection: "no apple", "avoid sony"
  const blockMatch = q.match(/(?:no|avoid|exclude|not)\s+(apple|sony|bose|samsung|google|dell|lenovo|hp|asus)/gi);
  if (blockMatch) {
    for (const m of blockMatch) {
      const brand = m.split(/\s+/).slice(-1)[0];
      const cap = brand.charAt(0).toUpperCase() + brand.slice(1);
      brandBlock.push(cap);
      const idx = brandAllow.findIndex((x) => x.toLowerCase() === brand);
      if (idx >= 0) brandAllow.splice(idx, 1);
    }
  }
  return { brandAllow, brandBlock };
}

function scoreConfidence(p: {
  category: string;
  budgetMax?: number;
  useCases: string[];
}): number {
  let score = 40;
  if (p.category !== "general") score += 30;
  if (p.budgetMax) score += 15;
  if (p.useCases.length > 0) score += 15;
  return Math.min(100, score);
}
