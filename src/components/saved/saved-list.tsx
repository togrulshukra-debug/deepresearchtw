"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Search as SearchIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export interface SavedItem {
  reportId: string;
  title: string;
  summary: string;
  query: string;
  category: string;
  createdAt: string;
  topProduct: string | null;
  productCount: number;
}

interface Props {
  items: SavedItem[];
}

export function SavedList({ items }: Props) {
  const [filter, setFilter] = React.useState("");

  const filtered = React.useMemo(() => {
    const f = filter.trim().toLowerCase();
    if (!f) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(f) ||
        i.query.toLowerCase().includes(f) ||
        i.category.toLowerCase().includes(f) ||
        (i.topProduct?.toLowerCase().includes(f) ?? false),
    );
  }, [items, filter]);

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={`Filter ${items.length} saved report${items.length === 1 ? "" : "s"}`}
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {filter
              ? `No saved reports match "${filter}".`
              : "No saved reports yet. Open a report and click Save to keep it here."}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => (
            <SavedRow key={item.reportId} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function SavedRow({ item }: { item: SavedItem }) {
  return (
    <Link
      href={`/reports/${item.reportId}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
    >
      <Card className="transition-colors hover:border-primary/50">
        <CardContent className="py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant="outline" className="text-[10px]">
                  {item.category.replace(/-/g, " ") || "general"}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDate(item.createdAt)} ·{" "}
                  {item.productCount} pick
                  {item.productCount === 1 ? "" : "s"}
                </span>
              </div>
              <h3 className="font-semibold leading-tight truncate">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {item.summary}
              </p>
              {item.topProduct ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Top pick:{" "}
                  <span className="text-foreground font-medium">
                    {item.topProduct}
                  </span>
                </p>
              ) : null}
            </div>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function SavedEmpty() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Bookmark className="h-5 w-5 text-muted-foreground" />
        </span>
        <h3 className="mt-4 font-semibold">No saved reports yet</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Start a research from the homepage and click{" "}
          <span className="font-medium text-foreground">Save</span> on any
          report to keep it here.
        </p>
        <Link
          href="/"
          className="mt-5 text-sm font-medium text-primary hover:underline"
        >
          Start your first research →
        </Link>
      </CardContent>
    </Card>
  );
}
