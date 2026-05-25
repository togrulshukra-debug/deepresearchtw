import { prisma } from "@/lib/db";
import { getSessionId } from "@/lib/session";
import { SavedList, SavedEmpty, type SavedItem } from "@/components/saved/saved-list";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const sessionId = await getSessionId();

  const saves = sessionId
    ? await prisma.savedReport.findMany({
        where: { sessionId },
        orderBy: { createdAt: "desc" },
        include: {
          report: {
            include: {
              query: true,
              products: {
                orderBy: { rank: "asc" },
                take: 1,
                select: { name: true },
              },
              _count: { select: { products: true } },
            },
          },
        },
      })
    : [];

  const items: SavedItem[] = saves
    .filter((s) => s.report.status === "completed")
    .map((s) => ({
      reportId: s.report.id,
      title: s.report.title,
      summary: s.report.summary,
      query: s.report.query.query,
      category: s.report.query.category ?? "general",
      createdAt: s.report.createdAt.toISOString(),
      topProduct: s.report.products[0]?.name ?? null,
      productCount: s.report._count.products,
    }));

  return (
    <div className="container max-w-4xl py-10">
      <header className="mb-8">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Library
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Saved reports
        </h1>
        <p className="mt-2 text-muted-foreground">
          Reports you've bookmarked from this browser. They live until you clear
          cookies or sign in (coming soon).
        </p>
      </header>

      {items.length === 0 ? <SavedEmpty /> : <SavedList items={items} />}
    </div>
  );
}
