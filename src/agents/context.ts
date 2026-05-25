import type { LLMClient } from "@/services/llm";
import type { WebSearchClient } from "@/services/web-search";
import type { ProgressEvent } from "@/lib/types";

/**
 * Pipeline context passed to every agent. Carries shared dependencies
 * (LLM, web search) plus a progress emitter that persists events to the
 * `ResearchReport.progress` JSON column.
 */
export interface PipelineCtx {
  search: WebSearchClient;
  llm: LLMClient;
  emit: (event: ProgressEvent) => Promise<void> | void;
}

export type Agent<I, O> = (input: I, ctx: PipelineCtx) => Promise<O>;
