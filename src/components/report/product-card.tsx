import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink,
  Check,
  Minus,
  Quote,
  ChevronDown,
} from "lucide-react";
import type { SourceType } from "@/lib/types";

export interface ProductCardData {
  id: string;
  rank: number;
  score: number;
  name: string;
  brand: string;
  priceRange: string;
  imageUrl: string | null;
  productUrl: string | null;
  bestFor: string[];
  pros: string[];
  cons: string[];
  keySpecs: Record<string, string>;
  reasoning: string | null;
  sources: {
    id: string;
    sourceTitle: string;
    sourceUrl: string;
    sourceType: SourceType;
    extractedClaim: string;
  }[];
}

const BADGE_TONE: Record<string, "default" | "success" | "warning" | "accent"> = {
  "Best Overall": "success",
  "Best Budget": "warning",
  "Best Premium": "accent",
};

const SOURCE_TONE: Record<SourceType, string> = {
  manufacturer: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
  review: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  retailer: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  comparison: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
  forum: "bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-500/20",
  other: "bg-muted text-muted-foreground border-border",
};

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Card className="overflow-hidden">
      <div className="grid sm:grid-cols-[120px_1fr] gap-4 sm:gap-0">
        {/* Image / rank rail */}
        <div className="relative bg-muted/40 sm:border-r flex items-center justify-center p-4 sm:py-6">
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
            <RankBadge rank={product.rank} />
          </div>
          {product.imageUrl ? (
            // Plain img to avoid Next.js image domain config in MVP.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-md"
            />
          ) : (
            <div className="h-20 w-20 rounded-md bg-muted" />
          )}
        </div>

        <CardContent className="p-5 space-y-4">
          {/* Header */}
          <div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {product.bestFor.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant={BADGE_TONE[tag] ?? "secondary"}
                  className="text-[10px]"
                >
                  {tag}
                </Badge>
              ))}
            </div>
            <h3 className="text-lg font-semibold leading-tight">
              {product.name}
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-muted-foreground">
              <span>{product.brand}</span>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
              <span className="font-medium text-foreground">
                {product.priceRange}
              </span>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
              <ScoreDot score={product.score} />
            </div>
          </div>

          {/* Pros / Cons */}
          <div className="grid sm:grid-cols-2 gap-3">
            <ProsConsList
              kind="pros"
              items={product.pros}
              icon={<Check className="h-3.5 w-3.5 text-emerald-500" />}
            />
            <ProsConsList
              kind="cons"
              items={product.cons}
              icon={<Minus className="h-3.5 w-3.5 text-amber-500" />}
            />
          </div>

          {/* Key specs */}
          {Object.keys(product.keySpecs).length > 0 ? (
            <div className="rounded-md border bg-muted/20 p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                Key specs
              </p>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                {Object.entries(product.keySpecs).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-dashed border-border/60 pb-1 last:border-0">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {/* Reasoning */}
          {product.reasoning ? (
            <div className="rounded-md border-l-2 border-primary/40 pl-3 py-1">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">
                Why this rank
              </p>
              <p className="text-sm italic text-muted-foreground">
                {product.reasoning}
              </p>
            </div>
          ) : null}

          {/* Sources */}
          {product.sources.length > 0 ? (
            <details className="group rounded-md border bg-card">
              <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 font-medium">
                  <Quote className="h-3.5 w-3.5 text-muted-foreground" />
                  {product.sources.length}{" "}
                  source{product.sources.length === 1 ? "" : "s"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="border-t divide-y text-sm">
                {product.sources.map((s) => (
                  <li key={s.id} className="px-3 py-2 space-y-1">
                    <div className="flex items-start gap-2">
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded border ${SOURCE_TONE[s.sourceType]}`}
                      >
                        {s.sourceType}
                      </span>
                      <a
                        href={s.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 font-medium hover:underline inline-flex items-center gap-1"
                      >
                        {s.sourceTitle}
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                      </a>
                    </div>
                    <p className="text-xs text-muted-foreground pl-1">
                      &ldquo;{s.extractedClaim}&rdquo;
                    </p>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          {/* Buy link */}
          {product.productUrl ? (
            <div>
              <a
                href={product.productUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View product page
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : null}
        </CardContent>
      </div>
    </Card>
  );
}

function RankBadge({ rank }: { rank: number }) {
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-background text-[10px] font-bold ring-2 ring-background shadow-sm">
      #{rank}
    </span>
  );
}

function ScoreDot({ score }: { score: number }) {
  const tone =
    score >= 80
      ? "bg-emerald-500"
      : score >= 65
        ? "bg-blue-500"
        : score >= 50
          ? "bg-amber-500"
          : "bg-muted-foreground";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${tone}`} />
      <span className="tabular-nums">{score}/100</span>
    </span>
  );
}

function ProsConsList({
  kind,
  items,
  icon,
}: {
  kind: "pros" | "cons";
  items: string[];
  icon: React.ReactNode;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5">
        {kind === "pros" ? "Pros" : "Cons"}
      </p>
      <ul className="space-y-1.5 text-sm">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-0.5">{icon}</span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
