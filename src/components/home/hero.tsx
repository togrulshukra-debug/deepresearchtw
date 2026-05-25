import { SearchBox } from "./search-box";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_30%,transparent_100%)]" />
      <div className="container py-14 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="outline" className="mb-5 gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            MVP · running on mocked search & LLM
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Stop reading 30 reviews.
            <br />
            <span className="bg-gradient-to-br from-foreground to-muted-foreground bg-clip-text text-transparent">
              Get one grounded answer.
            </span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground">
            DeepResearch is an AI agent that reads the web for you and returns a
            ranked, citation-backed buying report — with Best Overall, Best
            Budget, and use-case-specific picks.
          </p>
        </div>

        <div className="mt-10">
          <SearchBox />
        </div>
      </div>
    </section>
  );
}
