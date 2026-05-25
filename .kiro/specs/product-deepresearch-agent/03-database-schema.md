# Database Schema — Product DeepResearch Agent

Database: **Neon Postgres**, accessed via **Prisma**.

## Entity-Relationship Overview

```
UserQuery 1───1 ResearchReport 1───* Product 1───* ProductSource
                       │
                       1───1 ProductComparison
                       │
                       1───* SavedReport
```

## Models

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum ReportStatus {
  pending
  running
  completed
  failed
}

enum SourceType {
  manufacturer
  review
  retailer
  comparison
  forum
  other
}

model UserQuery {
  id         String   @id @default(cuid())
  query      String
  category   String?
  budget     Int?
  currency   String?
  region     String?
  useCase    String?
  rawParse   Json?    // ParsedQuery
  createdAt  DateTime @default(now())

  report     ResearchReport?
}

model ResearchReport {
  id                  String        @id @default(cuid())
  queryId             String        @unique
  query               UserQuery     @relation(fields: [queryId], references: [id], onDelete: Cascade)

  title               String
  summary             String        @db.Text
  finalRecommendation String        @db.Text
  confidenceScore     Int           @default(0)
  status              ReportStatus  @default(pending)
  progress            Json?         // ProgressEvent[]
  buyingGuide         Json?         // [{ audience, pick, why }]
  avoid               Json?         // [{ name, reason }]

  createdAt           DateTime      @default(now())
  updatedAt           DateTime      @updatedAt

  products            Product[]
  comparison          ProductComparison?
  saves               SavedReport[]

  @@index([status])
  @@index([createdAt])
}

model Product {
  id          String   @id @default(cuid())
  reportId    String
  report      ResearchReport @relation(fields: [reportId], references: [id], onDelete: Cascade)

  name        String
  brand       String
  category    String
  priceRange  String
  imageUrl    String?
  productUrl  String?
  rank        Int
  score       Int
  pros        String[] @default([])
  cons        String[] @default([])
  keySpecs    Json     @default("{}")
  bestFor     String[] @default([])
  reasoning   String?  @db.Text

  createdAt   DateTime @default(now())

  sources     ProductSource[]

  @@index([reportId, rank])
}

model ProductSource {
  id              String     @id @default(cuid())
  productId       String
  product         Product    @relation(fields: [productId], references: [id], onDelete: Cascade)

  sourceTitle     String
  sourceUrl       String
  sourceType      SourceType @default(other)
  extractedClaim  String     @db.Text

  createdAt       DateTime   @default(now())

  @@index([productId])
}

model ProductComparison {
  id              String   @id @default(cuid())
  reportId        String   @unique
  report          ResearchReport @relation(fields: [reportId], references: [id], onDelete: Cascade)

  comparisonJson  Json     // { columns: string[], rows: [...] }

  createdAt       DateTime @default(now())
}

model SavedReport {
  id         String   @id @default(cuid())
  reportId   String
  report     ResearchReport @relation(fields: [reportId], references: [id], onDelete: Cascade)
  sessionId  String   // anonymous browser cookie session
  label      String?
  createdAt  DateTime @default(now())

  @@unique([reportId, sessionId])
  @@index([sessionId])
}
```

## Indexing Notes

- `ResearchReport(status)` — quickly find running/failed jobs.
- `ResearchReport(createdAt)` — recent-first listings.
- `Product(reportId, rank)` — render ranked cards in order.
- `SavedReport(sessionId)` — fetch a user's saved list.
- `SavedReport(reportId, sessionId)` unique — prevent duplicate saves.

## JSON Column Shapes

- `UserQuery.rawParse` → `ParsedQuery` (TS type).
- `ResearchReport.progress` → `ProgressEvent[]`.
- `ResearchReport.buyingGuide` → `{ audience, pick, why }[]`.
- `ResearchReport.avoid` → `{ name, reason }[]`.
- `Product.keySpecs` → `Record<string, string>`.
- `ProductComparison.comparisonJson` → `{ columns, rows }`.

## Migration Plan

1. Initial migration creates all tables and enums above.
2. Seed script inserts two demo `UserQuery` + `ResearchReport` rows
   (earbuds, laptops) so the `/saved` page is non-empty on first run.
