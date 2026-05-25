/**
 * Seed script — creates two demo reports by running the real research
 * pipeline against deterministic fixture queries. Also pre-saves them under
 * a `seed-session` so the /saved page is non-empty on first run.
 *
 * Usage:
 *   pnpm db:seed   (after `pnpm db:push`)
 */
import { PrismaClient } from "@prisma/client";
import { runPipeline } from "../src/agents/pipeline";

const prisma = new PrismaClient();
const SEED_SESSION = "seed-session";

const SEED_QUERIES = [
  "Best wireless earbuds under £150 for calls and gym",
  "Find the best laptop for video editing under $1500",
];

async function main() {
  console.log("[seed] starting…");

  for (const q of SEED_QUERIES) {
    const existing = await prisma.userQuery.findFirst({
      where: { query: q },
      include: { report: true },
    });
    if (existing?.report?.status === "completed") {
      console.log(`[seed] already exists, skipping: ${q}`);
      await prisma.savedReport.upsert({
        where: {
          reportId_sessionId: {
            reportId: existing.report.id,
            sessionId: SEED_SESSION,
          },
        },
        update: {},
        create: { reportId: existing.report.id, sessionId: SEED_SESSION },
      });
      continue;
    }

    console.log(`[seed] running pipeline for: ${q}`);
    const userQuery = await prisma.userQuery.create({
      data: { query: q },
    });
    const report = await prisma.researchReport.create({
      data: {
        queryId: userQuery.id,
        title: "Researching...",
        summary: "",
        finalRecommendation: "",
        confidenceScore: 0,
        status: "pending",
      },
    });

    const result = await runPipeline(userQuery.id, report.id);
    if (!result.ok) {
      console.error(`[seed] pipeline failed: ${result.error}`);
      continue;
    }

    await prisma.savedReport.upsert({
      where: {
        reportId_sessionId: {
          reportId: report.id,
          sessionId: SEED_SESSION,
        },
      },
      update: {},
      create: { reportId: report.id, sessionId: SEED_SESSION },
    });
    console.log(`[seed] done: report ${report.id}`);
  }

  console.log("[seed] complete.");
}

main()
  .catch((e) => {
    console.error("[seed] failed", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
