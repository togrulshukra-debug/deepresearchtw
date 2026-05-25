import type { SearchHit } from "@/lib/types";
import type { WebSearchClient } from "./index";
import { pickFixture } from "@/lib/fixtures";

/**
 * Deterministic mock implementation. Drives the entire pipeline from the
 * fixture catalog so the MVP can run without any external network calls.
 */
export class MockWebSearchClient implements WebSearchClient {
  async search(
    query: string,
    opts?: { limit?: number; site?: string },
  ): Promise<SearchHit[]> {
    const fixture = pickFixture(query);
    const hits: SearchHit[] = fixture.products.flatMap((p) =>
      p.sources.map((s) => ({
        title: s.title,
        url: s.url,
        snippet: s.extractedClaim,
        domain: safeDomain(s.url),
      })),
    );
    const filtered = opts?.site
      ? hits.filter((h) => h.domain.includes(opts.site!))
      : hits;
    return filtered.slice(0, opts?.limit ?? 12);
  }

  async fetchPage(url: string) {
    return {
      url,
      title: `Mock fetch — ${safeDomain(url)}`,
      text:
        "This is mocked page content used by the MVP. In production this " +
        "would be the article body extracted via Mozilla Readability.",
    };
  }
}

function safeDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
