"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CircleDashed,
  Loader2,
  XCircle,
} from "lucide-react";
import type {
  PipelineStage,
  ProgressEvent,
  ReportStatusResponse,
} from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STAGE_LABELS: Record<PipelineStage, string> = {
  understanding: "Understanding the request",
  clarification: "Identifying clarification needs",
  discovery: "Finding product candidates",
  sources: "Gathering sources",
  extraction: "Extracting specs, prices, reviews",
  comparison: "Building comparison table",
  ranking: "Ranking against your needs",
  report: "Writing the final report",
};

const STAGE_ORDER: PipelineStage[] = [
  "understanding",
  "clarification",
  "discovery",
  "sources",
  "extraction",
  "comparison",
  "ranking",
  "report",
];

type StageState = "pending" | "running" | "done" | "error";

interface Props {
  queryId: string;
  initialStatus: ReportStatusResponse;
}

export function ProgressTimeline({ queryId, initialStatus }: Props) {
  const router = useRouter();
  const [status, setStatus] = React.useState<ReportStatusResponse>(initialStatus);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (status.status === "completed" || status.status === "failed") return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function poll() {
      try {
        const res = await fetch(`/api/research/status/${queryId}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const next = (await res.json()) as ReportStatusResponse;
        if (cancelled) return;
        setStatus(next);
        if (next.status === "completed" && next.reportId) {
          router.push(`/reports/${next.reportId}`);
          return;
        }
        if (next.status !== "failed") {
          timer = setTimeout(poll, 750);
        }
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : String(e));
        timer = setTimeout(poll, 1500);
      }
    }
    timer = setTimeout(poll, 600);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [queryId, status.status, router]);

  const stageStates = computeStageStates(status.progress, status.status);
  const doneCount = stageStates.filter((s) => s === "done").length;
  const percent = Math.round((doneCount / STAGE_ORDER.length) * 100);
  const failed = status.status === "failed";
  const completed = status.status === "completed";

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-medium">
                {failed
                  ? "Research failed"
                  : completed
                    ? "Research complete"
                    : "Researching..."}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {doneCount}/{STAGE_ORDER.length} stages complete
              </p>
            </div>
            <Badge
              variant={failed ? "destructive" : completed ? "success" : "outline"}
            >
              {percent}%
            </Badge>
          </div>
          <Progress value={percent} />
        </CardContent>
      </Card>

      <ol className="space-y-3">
        {STAGE_ORDER.map((stage, idx) => {
          const state = stageStates[idx];
          return (
            <li key={stage}>
              <StageRow
                label={STAGE_LABELS[stage]}
                state={state}
                index={idx + 1}
              />
            </li>
          );
        })}
      </ol>

      {completed && status.reportId ? (
        <div className="flex justify-end">
          <Button asChild>
            <a href={`/reports/${status.reportId}`}>View report →</a>
          </Button>
        </div>
      ) : null}

      {failed ? (
        <Card className="border-destructive/30">
          <CardContent className="pt-6 text-sm">
            <p className="font-medium text-destructive">
              The research pipeline failed.
            </p>
            <p className="mt-2 text-muted-foreground">
              {findErrorMessage(status.progress) ??
                "An unexpected error occurred. Try a new query from the homepage."}
            </p>
          </CardContent>
        </Card>
      ) : null}

      {error && !failed ? (
        <p className="text-xs text-muted-foreground">
          (Polling hiccup: {error} — retrying...)
        </p>
      ) : null}
    </div>
  );
}

function StageRow({
  label,
  state,
  index,
}: {
  label: string;
  state: StageState;
  index: number;
}) {
  const Icon =
    state === "done"
      ? CheckCircle2
      : state === "running"
        ? Loader2
        : state === "error"
          ? XCircle
          : CircleDashed;
  const tone =
    state === "done"
      ? "text-emerald-500"
      : state === "running"
        ? "text-primary"
        : state === "error"
          ? "text-destructive"
          : "text-muted-foreground/50";
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3">
      <span className="text-xs text-muted-foreground tabular-nums">
        {index.toString().padStart(2, "0")}
      </span>
      <Icon
        className={`h-4 w-4 shrink-0 ${tone} ${state === "running" ? "animate-spin" : ""}`}
      />
      <span
        className={`text-sm flex-1 ${
          state === "pending"
            ? "text-muted-foreground"
            : state === "error"
              ? "text-destructive"
              : ""
        }`}
      >
        {label}
      </span>
      {state === "running" ? (
        <Badge variant="outline" className="text-xs">
          running
        </Badge>
      ) : null}
    </div>
  );
}

function computeStageStates(
  events: ProgressEvent[] | null | undefined,
  reportStatus: ReportStatusResponse["status"],
): StageState[] {
  const states: StageState[] = STAGE_ORDER.map(() => "pending");
  if (!events) return states;
  for (const ev of events) {
    if (ev.stage === "error") continue;
    const idx = STAGE_ORDER.indexOf(ev.stage as PipelineStage);
    if (idx < 0) continue;
    if (ev.status === "started" && states[idx] !== "done") states[idx] = "running";
    if (ev.status === "done") states[idx] = "done";
    if (ev.status === "error") states[idx] = "error";
  }
  if (reportStatus === "failed") {
    const lastRunningIdx = states.lastIndexOf("running");
    if (lastRunningIdx >= 0) states[lastRunningIdx] = "error";
  }
  return states;
}

function findErrorMessage(events?: ProgressEvent[] | null): string | undefined {
  if (!events) return;
  const err = [...events].reverse().find((e) => e.status === "error");
  return err?.message;
}
