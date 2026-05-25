# Technical Design — Product DeepResearch Agent

## 1. High-Level Architecture

```
 ┌─────────────────────┐        ┌──────────────────────────────┐
 │  Next.js App Router │        │      Neon Postgres           │
 │  (RSC + Client)     │◄──────►│  Prisma client (server only) │
 │  Tailwind + shadcn  │        └──────────────────────────────┘
 └──────────┬──────────┘
            │ Server Actions / Route Handlers
            ▼
 ┌──────────────────────────────────────────────────────────┐
 │              Research Orchestrator (server)              │
 │  ┌────────────┐ ┌────────────┐ ┌────────────────────┐   │
 │  │ Query      │→│ Clarify    │→│ ProductDiscovery   │   │
 │  │ Understand │ │            │ │                    │   │
 │  └────────────┘ └────────────┘ └─────────┬──────────┘   │
 │                                          ▼              │
 │  ┌──────────────┐ ┌──────────────┐ ┌────────────────┐   │
 │  │ Source       │ │ Product      │ │ Comparison     │   │
 │  │ Gathering    │→│ Extraction   │→│                │   │
 │  └──────────────┘ └──────────────┘ └────┬───────────┘   │
 │                                         ▼               │
 │                       ┌────────────┐ ┌───────────────┐  │
 │                       │ Ranking    │→│ ReportWriter  │  │
 │                       └────────────┘ └───────────────┘  │
 └──────────────────────────────────────────────────────────┘
            │
            ▼
 ┌────────────────────────┐    ┌──────────────────────────────┐
 │  ResearchClient (LLM)  │    │   WebSearchClient            │
 │  Vercel AI SDK         │    │   (mock now, Tavily/Exa later) │
 └────────────────────────┘    └──────────────────────────────┘
```

## 2. Module Layout

```
src/
  app/
    page.tsx                           # Homepage
    research/
      [queryId]/
        page.tsx                       # Clarification + progress
        actions.ts                     # Server actions: clarify, run pipeline
    reports/
      [id]/
        page.tsx                       # Final report
    saved/
      page.tsx                         # Saved reports
    api/
      research/
        run/route.ts                   # POST start a pipeline
        status/[queryId]/route.ts      # GET pipeline status (SSE-ready)
  components/
    ui/                                # shadcn primitives
    home/                              # Hero, ExamplePrompts
    research/                          # ProgressTimeline, ClarificationForm
    report/                            # ProductCard, ComparisonTable, CitationList
    layout/                            # Header, Footer, ThemeProvider
  lib/
    db.ts                              # Prisma singleton
    utils.ts                           # cn, formatPrice, etc.
    types.ts                           # Shared domain types
    fixtures/
      earbuds.ts                       # Mock product fixtures
      laptops.ts
  agents/
    pipeline.ts                        # runPipeline orchestrator
    queryUnderstanding.ts
    clarification.ts
    productDiscovery.ts
    sourceGathering.ts
    productExtraction.ts
    comparison.ts
    ranking.ts
    reportWriter.ts
  services/
    web-search/
      index.ts                         # WebSearchClient interface
      mock.ts                          # MockWebSearchClient
    llm/
      index.ts                         # LLMClient interface
      mock.ts                          # MockLLMClient (deterministic outputs)
  prisma/
    schema.prisma
    seed.ts
```

## 3. Domain Types (TypeScript)

```ts
export type Region = "US" | "UK" | "EU" | "GLOBAL";

export interface ParsedQuery {
  rawQuery: string;
  category: string;            // "wireless-earbuds", "laptops", ...
  budgetMax?: number;
  budgetCurrency?: "USD" | "GBP" | "EUR";
  region: Region;
  useCases: string[];          // ["calls", "gym"]
  mustHaves: string[];         // ["ANC", "ipx5"]
  brandAllow: string[];
  brandBlock: string[];
  confidence: number;          // 0-100, how sure parsing is
}

export interface CandidateProduct {
  name: string;
  brand: string;
  category: string;
  estimatedPriceRange?: string;
}

export interface SourceRef {
  title: string;
  url: string;
  type: "manufacturer" | "review" | "retailer" | "comparison" | "forum" | "other";
  extractedClaim: string;
}

export interface ExtractedProduct {
  name: string;
  brand: string;
  category: string;
  priceRange: string;
  imageUrl?: string;
  productUrl?: string;
  keySpecs: Record<string, string>;
  pros: string[];
  cons: string[];
  bestFor: string[];           // ["Best Overall", "Best Battery"]
  sources: SourceRef[];
}

export interface RankedProduct extends ExtractedProduct {
  rank: number;
  score: number;               // 0-100
  reasoning: string;           // why this rank
}

export interface ResearchReportPayload {
  title: string;
  summary: string;
  finalRecommendation: string;
  confidenceScore: number;
  products: RankedProduct[];
  comparison: ComparisonTable;
  avoid?: { name: string; reason: string }[];
  buyingGuide: { audience: string; pick: string; why: string }[];
}

export interface ComparisonTable {
  columns: string[];           // ["Price", "ANC", "Battery", "Weight"]
  rows: { product: string; values: Record<string, string> }[];
}
```

## 4. Pipeline Contract

Each agent is a pure async function:

```ts
type Agent<I, O> = (input: I, ctx: PipelineCtx) => Promise<O>;

interface PipelineCtx {
  search: WebSearchClient;
  llm: LLMClient;
  emit: (event: ProgressEvent) => void;
}

type ProgressEvent =
  | { stage: "understanding"; status: "started" | "done"; data?: ParsedQuery }
  | { stage: "clarification"; status: "started" | "done"; needs?: ClarificationField[] }
  | { stage: "discovery"; status: "started" | "done"; data?: CandidateProduct[] }
  | { stage: "sources"; status: "started" | "done"; counts?: Record<string, number> }
  | { stage: "extraction"; status: "started" | "done"; data?: ExtractedProduct[] }
  | { stage: "comparison"; status: "started" | "done" }
  | { stage: "ranking"; status: "started" | "done"; data?: RankedProduct[] }
  | { stage: "report"; status: "started" | "done"; reportId?: string }
  | { stage: "error"; message: string };
```

`runPipeline(parsedQuery, ctx)` calls each stage in order, emitting events,
persisting the final report via Prisma.

## 5. External Service Interfaces

```ts
export interface WebSearchClient {
  search(query: string, opts?: { limit?: number; site?: string }): Promise<SearchHit[]>;
  fetchPage(url: string): Promise<{ url: string; title: string; text: string }>;
}

export interface LLMClient {
  generateJSON<T>(args: {
    system: string;
    user: string;
    schema: ZodSchema<T>;     // optional, mock returns typed shape
  }): Promise<T>;
  generateText(args: { system: string; user: string }): Promise<string>;
}
```

For MVP both are implemented with deterministic mocks driven by category
fixtures. Real implementations wire to:

- WebSearch → Tavily / Exa / Brave
- LLM → Vercel AI Gateway → OpenAI / Anthropic via `ai` SDK

## 6. Server Actions vs Route Handlers

- `app/research/[queryId]/actions.ts`: `submitClarification()`, `runResearch()`.
- `app/api/research/status/[queryId]/route.ts`: GET endpoint that the
  research page polls (SSE-ready upgrade path) for progress events stored on
  the `ResearchReport` row (`status`, `progress` JSON column).

Persistence model: instead of in-memory pub/sub (lost on serverless cold
starts), the orchestrator writes progress to `ResearchReport.progress` (JSON)
and the client polls every 750ms until `status === "completed"`.

## 7. Error Handling

- Each agent wrapped with `runStage(name, fn)` that catches and:
  - Marks `ResearchReport.status = "failed"`.
  - Appends `{ stage, error }` to progress JSON.
  - Re-throws so the orchestrator can short-circuit.
- UI shows a `<ErrorState>` with retry CTA.

## 8. Styling

- Tailwind + shadcn/ui (Card, Badge, Button, Input, Table, Progress, Tabs).
- Theme via `next-themes` with system / light / dark.
- Custom badges: `Best Overall`, `Best Budget`, `Best Premium`, `Best Battery`,
  `Best for Calls`, `Best for Travel`, `Editor's Pick`.

## 9. MVP Cuts

- No real LLM call; mocks return realistic, deterministic outputs.
- No real web search; mocks return URLs to known reputable review sites with
  representative `extractedClaim` snippets.
- No auth; saved reports identified by anonymous browser cookie session id.

## 10. Security Notes

- All Prisma usage is server-only (`server-only` package import in `lib/db.ts`).
- No secrets in client components.
- Validate `queryId` / `id` are CUIDs before DB lookups.
