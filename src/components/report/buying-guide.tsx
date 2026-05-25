import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Compass } from "lucide-react";
import type { BuyingGuideEntry } from "@/lib/types";

export function BuyingGuide({ entries }: { entries: BuyingGuideEntry[] }) {
  if (!entries || entries.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-primary" />
          What to buy depending on your needs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {entries.map((e, i) => (
          <div
            key={i}
            className="rounded-lg border p-4 bg-card hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <p className="text-sm text-muted-foreground">{e.audience}</p>
              <Badge variant="secondary" className="text-xs">
                Pick: {e.pick}
              </Badge>
            </div>
            <p className="mt-2 text-sm">{e.why}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
