# Task Breakdown — Product DeepResearch Agent (MVP)

## Phase 1 — Foundation

- **T1.1** Scaffold Next.js 15 (App Router) + TypeScript + Tailwind + ESLint.
- **T1.2** Add shadcn/ui primitives: button, card, input, badge, table, progress, tabs, separator, scroll-area, skeleton, sheet, sonner (toast).
- **T1.3** Add dark mode via `next-themes`, build `<ThemeProvider>` and toggle.
- **T1.4** Create `<Header>`, `<Footer>`, root layout, fonts (Inter + JetBrains Mono).
- **T1.5** Add Prisma + Neon-compatible Postgres URL env handling. Create `lib/db.ts` singleton.

## Phase 2 — Domain & Data

- **T2.1** Author `prisma/schema.prisma` per schema doc.
- **T2.2** Generate Prisma client and create initial migration.
- **T2.3** Define `lib/types.ts` with all shared domain types.
- **T2.4** Author fixtures `lib/fixtures/earbuds.ts` and `lib/fixtures/laptops.ts` with realistic candidate products, sources, specs, pros/cons.
- **T2.5** Author `prisma/seed.ts` that creates two demo reports from fixtures.

## Phase 3 — Services

- **T3.1** `services/web-search/index.ts` interface + `mock.ts` returning hits keyed by category & query keywords (drawn from fixtures).
- **T3.2** `services/llm/index.ts` interface + `mock.ts` for deterministic JSON outputs (parsed query, ranking justifications, summary, buying-guide entries).

## Phase 4 — Agents

- **T4.1** `agents/queryUnderstanding.ts` — parses raw text → `ParsedQuery` using LLM mock + heuristic regex for budget/region.
- **T4.2** `agents/clarification.ts` — given a `ParsedQuery`, returns missing fields (e.g. budget unknown).
- **T4.3** `agents/productDiscovery.ts` — uses `search` + LLM to produce `CandidateProduct[]`.
- **T4.4** `agents/sourceGathering.ts` — collects 2–4 `SourceRef`s per candidate.
- **T4.5** `agents/productExtraction.ts` — LLM mock turns sources into `ExtractedProduct`.
- **T4.6** `agents/comparison.ts` — builds the `ComparisonTable` from extracted products.
- **T4.7** `agents/ranking.ts` — assigns rank, score, reasoning, badges; picks Best Overall / Budget / Premium.
- **T4.8** `agents/reportWriter.ts` — produces title, summary, recommendation, buyingGuide, avoid list.
- **T4.9** `agents/pipeline.ts` — orchestrator with progress emit + DB writes + try/catch per stage.

## Phase 5 — Pages

- **T5.1** Homepage (`/`): hero, search input, example prompts, "How it works" 3-card section.
- **T5.2** Research page (`/research/[queryId]`): clarification form (skippable), progress timeline (polls status endpoint).
- **T5.3** Report page (`/reports/[id]`): summary, ranked product cards (with badges), comparison table, citations panel, pros/cons, "What to buy depending on…", avoid list, save button.
- **T5.4** Saved page (`/saved`): card grid of saved reports + search filter.

## Phase 6 — Server Endpoints / Actions

- **T6.1** `app/api/research/run/route.ts`: POST `{ query }` → creates `UserQuery` + `ResearchReport(pending)`, kicks off pipeline (awaited synchronously for MVP — fast since fully mocked), returns `{ queryId, reportId }`.
- **T6.2** `app/api/research/status/[queryId]/route.ts`: returns `{ status, progress, reportId? }`.
- **T6.3** Server action `saveReport(reportId)` reading `sessionId` cookie.

## Phase 7 — Polish

- **T7.1** Skeleton states for cards & tables.
- **T7.2** Empty states for `/saved` and report-not-found.
- **T7.3** Responsive check at 375 / 768 / 1280.
- **T7.4** `prisma generate` + `next build` clean.

## Phase 8 — Ship

- **T8.1** Commit on `feat/product-deepresearch-agent-mvp`.
- **T8.2** `github_push_to_remote`.
- **T8.3** Open PR with summary + screenshots checklist.

## Risk Register

| Risk                                                 | Mitigation                                              |
| ---------------------------------------------------- | ------------------------------------------------------- |
| Serverless cold starts kill in-memory progress queue | Persist progress to `ResearchReport.progress` JSON      |
| Fixture data feels fake                              | Use real product names/sources from May 2026 research   |
| Prisma generate not run during build                 | Add `postinstall: prisma generate` script               |
| Neon needs SSL / connection pooling                  | `lib/db.ts` reuses one client; doc env both URLs         |
| Build fails for missing `DATABASE_URL` at build time | Avoid Prisma calls at module top-level; instantiate lazily |
