import type { LLMClient, LLMIntent } from "./index";

/**
 * Deterministic mock LLM. Returns intent-tagged payloads passed by the agent.
 *
 * The mock does NOT call out to a real model. Each agent prepares a
 * structured `payload` representing its already-computed output (built from
 * fixture data) and the LLM "returns" it, simulating an LLM whose JSON output
 * matched the agent's expectation.
 *
 * Replace with the Vercel AI SDK + `generateObject({ schema })` to get real
 * model-grounded outputs.
 */
export class MockLLMClient implements LLMClient {
  async generateJSON<T>(args: {
    system: string;
    user: string;
    intent: LLMIntent;
    payload?: unknown;
  }): Promise<T> {
    // Tiny artificial latency so the UI progress feels real.
    await sleep(120);
    if (args.payload === undefined) {
      throw new Error(
        `MockLLMClient: missing payload for intent="${args.intent}". ` +
          `In MVP, agents pre-compute the payload from fixtures.`,
      );
    }
    return args.payload as T;
  }

  async generateText(args: {
    system: string;
    user: string;
    intent: LLMIntent;
    payload?: unknown;
  }): Promise<string> {
    await sleep(80);
    if (typeof args.payload === "string") return args.payload;
    return JSON.stringify(args.payload ?? "");
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
