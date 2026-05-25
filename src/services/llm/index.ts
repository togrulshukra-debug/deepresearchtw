/**
 * Minimal provider-agnostic LLM interface.
 *
 * Real implementation: wire to the Vercel AI SDK / AI Gateway with OpenAI
 * (`openai('gpt-4o-mini')`) or Anthropic (`anthropic('claude-sonnet-4')`)
 * via the `generateObject`/`generateText` helpers, passing zod schemas.
 */
export interface LLMClient {
  generateJSON<T>(args: {
    system: string;
    user: string;
    /** Tag identifying which mock response to return (for the mock client). */
    intent: LLMIntent;
    /** Arbitrary structured input payload the agent wants to forward. */
    payload?: unknown;
  }): Promise<T>;
  generateText(args: {
    system: string;
    user: string;
    intent: LLMIntent;
    payload?: unknown;
  }): Promise<string>;
}

export type LLMIntent =
  | "parseQuery"
  | "needClarification"
  | "discoverProducts"
  | "extractProduct"
  | "buildComparison"
  | "rankProducts"
  | "writeReport";

export { MockLLMClient } from "./mock";
