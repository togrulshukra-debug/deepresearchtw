# Product DeepResearch Agent

An AI research assistant for product purchases. Enter a buying question
("Best wireless earbuds under £150 for calls and gym") and receive a
citation-backed buying report with ranked picks, comparison table, and
use-case-specific recommendations.

## Stack

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS** + **shadcn/ui**
- **Prisma** + **Neon Postgres**
- **Vercel AI SDK** (real LLM) — mocked for the MVP
- Modular agent pipeline (8 stages)

## Pipeline

```
QueryUnderstanding → Clarification → ProductDiscovery →
SourceGathering → ProductExtraction → Comparison →
Ranking → ReportWriter
```

Each stage is a pure async function with typed inputs/outputs and emits a
`ProgressEvent` that's persisted to `ResearchReport.progress` so the UI can poll
status across serverless cold starts.

## Local development

```bash
pnpm install                     # or npm install / yarn
cp .env.example .env             # set DATABASE_URL to a Neon URL
pnpm db:push                     # apply Prisma schema
pnpm db:seed                     # create demo earbuds + laptops reports
pnpm dev
```

Open http://localhost:3000.

## Pages

| Path                      | Description                                |
| ------------------------- | ------------------------------------------ |
| `/`                       | Hero, search box, examples, how-it-works   |
| `/research/[queryId]`     | Clarification form + live progress         |
| `/reports/[id]`           | Final report (ranked cards + comparison)   |
| `/saved`                  | Saved reports for the current session      |

## Project layout

```
src/
  app/                      # App Router pages, route handlers, actions
  components/               # UI components (shadcn primitives + features)
  agents/                   # 8-stage research pipeline
  services/
    web-search/             # WebSearchClient (mock + real)
    llm/                    # LLMClient (mock + real)
  lib/
    db.ts                   # Prisma singleton
    fixtures/               # Realistic mock product data
    types.ts                # Shared domain types
prisma/
  schema.prisma             # All models
  seed.ts
.kiro/specs/product-deepresearch-agent/
  01-prd.md
  02-technical-design.md
  03-database-schema.md
  04-task-breakdown.md
```

## Replacing the mocks

Both external integrations are behind interfaces:

- `services/web-search/index.ts` → swap `MockWebSearchClient` for Tavily/Exa/Brave.
- `services/llm/index.ts` → swap `MockLLMClient` for the Vercel AI SDK with
  OpenAI / Anthropic via the AI Gateway.

The agent layer never imports a concrete client directly — it receives one via
`PipelineCtx`, so wiring real providers is a single-file change.

## Research integrity rules

1. Never invent specs, prices, or review claims.
2. Every factual claim must be attached to a `ProductSource`.
3. Conflicting sources must be surfaced, not hidden.
4. Agent opinions are clearly marked as such.

See `.kiro/specs/product-deepresearch-agent/` for full PRD and design.
