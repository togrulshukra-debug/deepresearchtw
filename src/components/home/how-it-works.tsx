import { Card, CardContent } from "@/components/ui/card";
import { ListChecks, Search, Trophy } from "lucide-react";

const STEPS = [
  {
    icon: ListChecks,
    title: "1. Understand your needs",
    body:
      "We extract category, budget, region, use cases, and must-haves from your query. " +
      "Optional clarifications fill any gaps.",
  },
  {
    icon: Search,
    title: "2. Research the catalog",
    body:
      "Eight specialised agents discover candidates, gather sources, extract specs " +
      "and reviews, and compare options — all citation-backed.",
  },
  {
    icon: Trophy,
    title: "3. Get a ranked report",
    body:
      "A structured report with Best Overall, Budget, Premium, and use-case picks. " +
      "Every fact links back to its source.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 border-t">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            How it works
          </h2>
          <p className="mt-3 text-muted-foreground">
            A modular research pipeline turns a free-text question into a
            citation-backed buying report — so you stop scrolling listicles.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <Card key={s.title} className="p-2">
              <CardContent className="p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <s.icon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {s.body}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
