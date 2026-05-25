import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { prisma } from "@/lib/db";
import type {
  AvoidEntry,
  BuyingGuideEntry,
  ComparisonTable as ComparisonTableType,
  SourceType,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ReportHeader } from "@/components/report/report-header";
import { SummaryCard } from "@/components/report/summary-card";
import {
  ProductCard,
  type ProductCardData,
} from "@/components/report/product-card";
import { ComparisonTable } from "@/components/report/comparison-table";
import { BuyingGuide } from "@/components/report/buying-guide";
import { AvoidSection } from "@/components/report/avoid-section";
import { SESSION_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const report = await prisma.researchReport.findUnique({
    where: { id },
    include: {
      query: true,
      products: {
        orderBy: { rank: "asc" },
        include: { sources: true },
      },
      comparison: true,
    },
  });

  if (!report) notFound();

  // Saved state for current session.
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  const initiallySaved = sessionId
    ? Boolean(
        await prisma.savedReport.findUnique({
          where: {
            reportId_sessionId: { reportId: report.id, sessionId },
          },
          select: { id: true },
        }),
      )
    : false;

  const products: ProductCardData[] = report.products.map((p) => ({
    id: p.id,
    rank: p.rank,
    score: p.score,
    name: p.name,
    brand: p.brand,
    priceRange: p.priceRange,
    imageUrl: p.imageUrl,
    productUrl: p.productUrl,
    bestFor: p.bestFor,
    pros: p.pros,
    cons: p.cons,
    keySpecs: (p.keySpecs as unknown as Record<string, string>) ?? {},
    reasoning: p.reasoning,
    sources: p.sources.map((s) => ({
      id: s.id,
      sourceTitle: s.sourceTitle,
      sourceUrl: s.sourceUrl,
      sourceType: s.sourceType as SourceType,
      extractedClaim: s.extractedClaim,
    })),
  }));

  const comparison =
    (report.comparison?.comparisonJson as unknown as ComparisonTableType | null) ??
    null;
  const buyingGuide =
    (report.buyingGuide as unknown as BuyingGuideEntry[] | null) ?? [];
  const avoid = (report.avoid as unknown as AvoidEntry[] | null) ?? [];

  // Pending / running / failed states still hit this page; show contextual UI.
  if (report.status !== "completed") {
    return (
      <div className="container max-w-3xl py-10">
        <Button variant="ghost" size="sm" asChild className="mb-4 -ml-3">
          <Link href={`/research/${report.queryId}`}>
            <ArrowLeft className="h-4 w-4" />
            Back to research
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Report not ready</h1>
        <p className="mt-2 text-muted-foreground">
          The pipeline is still {report.status}. Watch progress on the research
          page.
        </p>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl py-10">
      <Button variant="ghost" size="sm" asChild className="mb-4 -ml-3">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          New research
        </Link>
      </Button>

      <ReportHeader
        reportId={report.id}
        title={report.title}
        query={report.query.query}
        confidenceScore={report.confidenceScore}
        initiallySaved={initiallySaved}
      />

      <div className="space-y-10">
        <SummaryCard
          summary={report.summary}
          recommendation={report.finalRecommendation}
        />

        {/* Ranked products */}
        <section>
          <h2 className="text-xl font-semibold mb-4">
            Ranked picks
            <span className="text-muted-foreground font-normal">
              {" "}· {products.length}
            </span>
          </h2>
          <div className="grid gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {comparison ? <ComparisonTable data={comparison} /> : null}

        <BuyingGuide entries={buyingGuide} />

        <AvoidSection entries={avoid} />
      </div>
    </div>
  );
}
