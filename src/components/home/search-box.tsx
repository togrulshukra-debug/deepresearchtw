"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const EXAMPLE_PROMPTS = [
  "Best wireless earbuds under £150 for calls and gym",
  "Compare MacBook Air M4 vs Dell XPS 13 for university",
  "Find the best laptop for video editing under $1500",
  "What are the best noise-cancelling earbuds in 2026?",
];

export function SearchBox() {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 5) {
      toast.error("Please enter a more detailed query (5+ characters).");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/research/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as { queryId: string; reportId: string };
      router.push(`/research/${data.queryId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Could not start research: ${message}`);
      setSubmitting(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function pickExample(prompt: string) {
    setQuery(prompt);
    textareaRef.current?.focus();
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative rounded-2xl border bg-card shadow-lg ring-1 ring-black/5 transition focus-within:ring-2 focus-within:ring-primary/40">
          <Textarea
            ref={textareaRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Best wireless earbuds under £150 for calls and gym"
            className="min-h-[120px] border-0 bg-transparent text-base resize-none focus-visible:ring-0 focus-visible:ring-offset-0 px-5 py-4"
            disabled={submitting}
          />
          <div className="flex items-center justify-between border-t px-3 py-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground pl-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                Press <kbd className="px-1 py-0.5 rounded border bg-muted font-mono text-[10px]">⌘ Enter</kbd> to research
              </span>
              <span className="sm:hidden">AI agent</span>
            </div>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  Research
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs uppercase tracking-wide text-muted-foreground mr-1">
          Try
        </span>
        {EXAMPLE_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => pickExample(p)}
            disabled={submitting}
            className="group"
          >
            <Badge
              variant="outline"
              className="cursor-pointer text-xs hover:border-primary hover:text-foreground transition-colors"
            >
              {p}
            </Badge>
          </button>
        ))}
      </div>
    </div>
  );
}
