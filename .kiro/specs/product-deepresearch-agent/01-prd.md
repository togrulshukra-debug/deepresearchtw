# Product Requirements Document — Product DeepResearch Agent

## 1. Summary

**Product DeepResearch Agent** is a web application that acts as an AI research
assistant for product purchases. The user enters a natural-language buying
question (e.g. *"Best wireless earbuds under £150 for calls and gym"*) and the
system runs a multi-step research pipeline that returns a structured,
citation-backed buying report with ranked recommendations, comparison tables,
and use-case-specific picks.

## 2. Goals

1. Replace 30+ minutes of manual review-reading with a single grounded answer.
2. Always cite sources for every factual claim (specs, prices, review opinions).
3. Distinguish facts from opinions from the agent's own recommendations.
4. Persist reports so users can revisit, share, and compare them later.
5. Ship a production-quality MVP with clean interfaces ready to swap in real
   web-search APIs and an LLM provider.

## 3. Non-Goals (MVP)

- Live e-commerce checkout / affiliate transactions.
- User authentication and accounts (reports are anonymous + sharable by id).
- Real-time price tracking, alerts, or stock checks.
- Multi-language responses (English only for MVP).
- Mobile native apps.

## 4. Target Users

- **Considered buyers** researching a £100+ purchase.
- **Tech-savvy shoppers** tired of SEO-stuffed listicles.
- **Gift buyers** who don't know a category well.

## 5. Core User Stories

| ID  | As a…           | I want to…                                                    | So that…                                          |
| --- | --------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| U1  | shopper         | type a free-form research query                               | I don't have to learn a structured form           |
| U2  | shopper         | answer optional clarifications (budget, region, use case)     | results match my actual constraints               |
| U3  | shopper         | watch live progress as the agent researches                   | I trust the system is working and isn't a black box |
| U4  | shopper         | see a ranked shortlist with badges (Best Overall, Budget…)    | I can decide quickly                              |
| U5  | shopper         | see citations behind every claim                              | I can verify and trust the recommendation         |
| U6  | shopper         | see a side-by-side comparison table                           | I can scan key specs at a glance                  |
| U7  | shopper         | see what to *avoid* and why                                   | I don't make a known mistake                      |
| U8  | shopper         | save / share a report by URL                                  | I can revisit it or send it to a friend           |
| U9  | returning user  | browse and search my previous reports                         | I can pick up where I left off                    |

## 6. Functional Requirements

### 6.1 Query intake

- Free-text query input on homepage.
- Example prompts to seed the imagination.
- Optional clarification step: budget, region, use case, must-haves, brand allow/block-list.

### 6.2 Research pipeline (8 stages)

1. **QueryUnderstandingAgent** — extracts category, budget, region, use case, features.
2. **ClarificationAgent** — decides whether to ask the user for more.
3. **ProductDiscoveryAgent** — lists candidate products.
4. **SourceGatheringAgent** — collects URLs per candidate.
5. **ProductExtractionAgent** — extracts specs, price ranges, review summaries, pros/cons.
6. **ComparisonAgent** — compares candidates against the user's needs.
7. **RankingAgent** — scores and ranks candidates.
8. **ReportWriterAgent** — generates the final readable report.

Each stage emits a progress event the UI can stream.

### 6.3 Report

A `ResearchReport` must contain:

- Title, summary answer, confidence score (0–100).
- 3–7 ranked products with name, brand, price range, image, link, score, rank,
  pros, cons, key specs, "best for" tags.
- Comparison table (rows = products, columns = key spec dimensions).
- Best-Overall, Best-Budget, Best-Premium, plus 1–N use-case picks
  (e.g. "Best for Calls", "Best Battery", "Best for Travel").
- Per-product source list with title, URL, source type, extracted claim.
- Optional "Avoid these" section.
- "What to buy depending on your needs" guidance section.

### 6.4 Persistence

- Every research run creates a `UserQuery` + `ResearchReport` row.
- Reports are addressable by id at `/reports/[id]`.
- `SavedReport` table tracks user-saved reports for a "Saved" page.

### 6.5 Pages

| Path                | Purpose                                              |
| ------------------- | ---------------------------------------------------- |
| `/`                 | Hero, search box, examples, how-it-works             |
| `/research/[queryId]` | Clarification + live progress                      |
| `/reports/[id]`     | Final report                                         |
| `/saved`            | List previously saved reports with search/filter     |

## 7. Non-Functional Requirements

- **Stack**: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Prisma + Neon Postgres + Vercel AI SDK.
- **Performance**: First report card visible within 6s on cached/mocked path.
- **Reliability**: All agent stages have try/catch + status transitions; report is never half-written.
- **Type safety**: 100% TypeScript with no `any` in domain types.
- **Testability**: Agent layer is pure functions over typed inputs.
- **Extensibility**: `searchWeb`, `fetchPageContent`, `extractProductData`,
  `rankProducts`, `generateReport` are interfaces with mock implementations
  swappable for real ones (Tavily/Exa/Brave + OpenAI/Anthropic via AI Gateway).

## 8. Research Integrity Rules

1. Never invent specs, prices, or review claims.
2. Every factual claim attaches to a `ProductSource`.
3. Conflicting data must be surfaced ("Sources disagree on battery life").
4. Prefer manufacturer pages, Wirecutter / RTINGS / What Hi-Fi / Tom's Guide / The Verge / PCMag / GSMArena, then retailers.
5. Mark agent-authored opinions as such; never present them as facts.

## 9. Acceptance Criteria

- [ ] Can submit a query and reach `/research/[id]` with progress UI.
- [ ] Pipeline completes and produces a `ResearchReport` row in Postgres.
- [ ] `/reports/[id]` renders ranked cards, comparison table, citations, pros/cons.
- [ ] At least two seed categories (earbuds, laptops) return realistic mock reports without any external network calls.
- [ ] `/saved` lists saved reports.
- [ ] `pnpm build` succeeds with no type errors.
- [ ] Mobile layout works at 375px width.
- [ ] Dark mode is supported.

## 10. Out of Scope (Tracked for v2)

- Auth (Clerk / NextAuth).
- Real LLM calls + real web-search integration.
- Affiliate links and click-tracking.
- Price-history tracking.
- Multi-region currency conversion.
- Export to PDF.
