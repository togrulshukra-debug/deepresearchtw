import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

export function SummaryCard({
  summary,
  recommendation,
}: {
  summary: string;
  recommendation: string;
}) {
  return (
    <div className="space-y-4">
      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
            Summary
          </p>
          <p className="text-base leading-relaxed">{summary}</p>
        </CardContent>
      </Card>
      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Lightbulb className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5">
                Final recommendation
              </p>
              <p className="text-base leading-relaxed">{recommendation}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
