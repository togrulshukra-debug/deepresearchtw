import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ComparisonTable as ComparisonTableType } from "@/lib/types";

export function ComparisonTable({ data }: { data: ComparisonTableType }) {
  if (!data || data.rows.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Side-by-side comparison</CardTitle>
      </CardHeader>
      <CardContent className="px-0 sm:px-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="sticky left-0 bg-muted/40 z-10 min-w-[180px]">
                Product
              </TableHead>
              {data.columns.map((c) => (
                <TableHead key={c} className="whitespace-nowrap">
                  {c}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.rows.map((row) => (
              <TableRow key={row.product}>
                <TableCell className="sticky left-0 bg-background z-10 font-medium">
                  {row.product}
                </TableCell>
                {data.columns.map((c) => (
                  <TableCell
                    key={c}
                    className="text-sm text-muted-foreground whitespace-nowrap"
                  >
                    {row.values[c] ?? "—"}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
