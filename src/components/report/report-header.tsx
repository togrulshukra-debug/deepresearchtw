"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Check, Link2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Props {
  reportId: string;
  title: string;
  query: string;
  confidenceScore: number;
  initiallySaved: boolean;
}

export function ReportHeader({
  reportId,
  title,
  query,
  confidenceScore,
  initiallySaved,
}: Props) {
  const router = useRouter();
  const [saved, setSaved] = React.useState(initiallySaved);
  const [pending, setPending] = React.useState(false);

  async function toggleSave() {
    setPending(true);
    try {
      const res = await fetch(`/api/reports/${reportId}/save`, {
        method: saved ? "DELETE" : "POST",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSaved(!saved);
      toast.success(saved ? "Removed from saved" : "Saved to your reports");
      router.refresh();
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not update save state",
      );
    } finally {
      setPending(false);
    }
  }

  function copyLink() {
    const url = `${window.location.origin}/reports/${reportId}`;
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success("Report link copied to clipboard"))
      .catch(() => toast.error("Could not copy"));
  }

  const confidenceTone =
    confidenceScore >= 75
      ? "success"
      : confidenceScore >= 50
        ? "accent"
        : "warning";

  return (
    <header className="border-b pb-6 mb-8">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        Research report
      </p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground italic">
        From your query: &ldquo;{query}&rdquo;
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Badge variant={confidenceTone} className="gap-1.5">
          <Sparkles className="h-3 w-3" />
          {confidenceScore}% confidence
        </Badge>
        <div className="flex-1" />
        <Button
          variant={saved ? "secondary" : "outline"}
          size="sm"
          onClick={toggleSave}
          disabled={pending}
        >
          {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          {saved ? "Saved" : "Save"}
        </Button>
        <Button variant="outline" size="sm" onClick={copyLink}>
          <Link2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    </header>
  );
}
