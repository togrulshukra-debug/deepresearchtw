import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { prisma } from "@/lib/db";
import type {
  ClarificationField,
  ParsedQuery,
  ProgressEvent,
  ReportStatusResponse,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ProgressTimeline } from "@/components/research/progress-timeline";
import { ClarificationCard } from "@/components/research/clarification-card";
import { clarificationAgent } from "@/agents/clarification";
import { buildContext } from "@/agents/pipeline";

export const dynamic = "force-dynamic";

export default async function ResearchPage({
  params,
}: {
  params: Promise<{ queryId: string }>;
}) {
  const { queryId } = await params;

  const userQuery = await prisma.userQuery.findUnique({
    where: { id: queryId },
    include: { report: true },
  });

  if (!userQuery) notFound();
  const report = userQuery.report;

  const initialStatus: ReportStatusResponse = {
    status: report?.status ?? "pending",
    reportId: report?.id,
    progress: (report?.progress as unknown as ProgressEvent[] | null) ?? [],
  };

  const parsed = (userQuery.rawParse as unknown as ParsedQuery | null) ?? null;
  const clarifications: ClarificationField[] = parsed
    ? await clarificationAgent(parsed, buildContext(null))
    : [];

  return (
    <div className="container max-w-3xl py-10">
      <Button variant="ghost" size="sm" asChild className="mb-4 -ml-3">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </Button>

      <div className="mb-8">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Researching
        </p>
        <h1 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">
          {userQuery.query}
        </h1>
      </div>

      <div className="space-y-6">
        <ClarificationCard parsed={parsed} clarifications={clarifications} />
        <ProgressTimeline queryId={queryId} initialStatus={initialStatus} />
      </div>
    </div>
  );
}
