import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Info } from "lucide-react";
import type { ClarificationField, ParsedQuery } from "@/lib/types";

interface Props {
  parsed: ParsedQuery | null;
  clarifications: ClarificationField[];
}

export function ClarificationCard({ parsed, clarifications }: Props) {
  if (!parsed) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Info className="h-4 w-4 text-primary" />
          What we understood
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <Detail
            label="Category"
            value={parsed.category.replace(/-/g, " ") || "—"}
          />
          <Detail label="Region" value={parsed.region} />
          <Detail
            label="Budget"
            value={
              parsed.budgetMax
                ? `${formatCurrency(parsed.budgetCurrency)}${parsed.budgetMax}`
                : "Not specified"
            }
          />
          <Detail
            label="Use cases"
            value={parsed.useCases.length > 0 ? parsed.useCases.join(", ") : "—"}
          />
          {parsed.mustHaves.length > 0 ? (
            <Detail label="Must-haves" value={parsed.mustHaves.join(", ")} />
          ) : null}
          {parsed.brandAllow.length > 0 ? (
            <Detail label="Include brands" value={parsed.brandAllow.join(", ")} />
          ) : null}
          {parsed.brandBlock.length > 0 ? (
            <Detail label="Avoid brands" value={parsed.brandBlock.join(", ")} />
          ) : null}
        </div>

        {clarifications.length > 0 ? (
          <div className="rounded-md border border-dashed p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
              Optional follow-ups that would sharpen the answer
            </p>
            <div className="flex flex-wrap gap-2">
              {clarifications.map((c) => (
                <Badge key={c.field} variant="outline" className="text-xs">
                  {c.label}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Skip this for now — research is running with the constraints we
              already extracted.
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b py-1.5 last:border-0">
      <span className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

function formatCurrency(c?: string) {
  switch (c) {
    case "GBP":
      return "£";
    case "EUR":
      return "€";
    default:
      return "$";
  }
}
