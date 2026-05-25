import type { SearchHit } from "@/lib/types";

/**
 * Provider-agnostic interface for web search + page fetching.
 * Real implementations: Tavily, Exa, Brave, Perplexity Search API, etc.
 */
export interface WebSearchClient {
  search(
    query: string,
    opts?: { limit?: number; site?: string },
  ): Promise<SearchHit[]>;
  fetchPage(url: string): Promise<{ url: string; title: string; text: string }>;
}

export { MockWebSearchClient } from "./mock";
