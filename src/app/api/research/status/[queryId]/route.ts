import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import type { ProgressEvent, ReportStatusResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/research/status/[queryId]
 * Returns { status, reportId, progress[] }.
 * Polled every ~750ms by the research page.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ queryId: string }> },
) {
  const { queryId } = await context.params;

  const userQuery = await prisma.userQuery.findUnique({
    where: { id: queryId },
    include: { report: true },
  });

  if (!userQuery) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const report = userQuery.report;
  const progress: ProgressEvent[] =
    (report?.progress as unknown as ProgressEvent[] | null) ?? [];

  const payload: ReportStatusResponse = {
    status: report?.status ?? "pending",
    reportId: report?.id,
    progress,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
