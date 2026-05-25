import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TriangleAlert } from "lucide-react";
import type { AvoidEntry } from "@/lib/types";

export function AvoidSection({ entries }: { entries: AvoidEntry[] }) {
  if (!entries || entries.length === 0) return null;
  return (
    <Card className="border-amber-500/30 bg-amber-500/[0.04]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <TriangleAlert className="h-5 w-5" />
          What to avoid
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {entries.map((e, i) => (
            <li key={i} className="text-sm">
              <span className="font-medium">{e.name}</span>
              <span className="text-muted-foreground"> — {e.reason}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
