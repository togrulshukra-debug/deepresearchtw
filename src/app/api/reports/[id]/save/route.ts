import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { getOrCreateSessionId } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/reports/[id]/save     — save report to the current session
 * DELETE /api/reports/[id]/save   — unsave
 */
export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: reportId } = await context.params;
  const sessionId = await getOrCreateSessionId();

  const report = await prisma.researchReport.findUnique({
    where: { id: reportId },
    select: { id: true },
  });
  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  await prisma.savedReport.upsert({
    where: { reportId_sessionId: { reportId, sessionId } },
    update: {},
    create: { reportId, sessionId },
  });

  return NextResponse.json({ saved: true });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: reportId } = await context.params;
  const sessionId = await getOrCreateSessionId();

  await prisma.savedReport
    .delete({
      where: { reportId_sessionId: { reportId, sessionId } },
    })
    .catch(() => undefined); // idempotent

  return NextResponse.json({ saved: false });
}
