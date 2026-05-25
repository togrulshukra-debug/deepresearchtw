import type { ClarificationField, ParsedQuery } from "@/lib/types";
import type { Agent } from "./context";

/**
 * ClarificationAgent — decide whether to ask the user follow-up questions.
 *
 * Returns a list of fields that, if answered, would meaningfully improve the
 * recommendation. The UI shows these as an *optional* form — users can skip.
 */
export const clarificationAgent: Agent<ParsedQuery, ClarificationField[]> =
  async (parsed, ctx) => {
    const fields: ClarificationField[] = [];

    if (parsed.budgetMax === undefined) {
      fields.push({
        field: "budget",
        label: "What's your budget?",
        reason:
          "Budget heavily affects ranking — premium picks differ from value picks.",
      });
    }

    if (parsed.region === "GLOBAL") {
      fields.push({
        field: "region",
        label: "Where are you buying?",
        reason: "Pricing and availability differ by region (US, UK, EU).",
      });
    }

    if (parsed.useCases.length === 0) {
      fields.push({
        field: "useCase",
        label: "What will you mainly use this for?",
        reason: "Use case (e.g. calls, gym, travel) drives which features matter.",
      });
    }

    if (parsed.mustHaves.length === 0 && parsed.category !== "general") {
      fields.push({
        field: "mustHaves",
        label: "Any must-have features?",
        reason: "Optional — e.g. ANC, water resistance, OLED display.",
      });
    }

    if (parsed.brandAllow.length === 0 && parsed.brandBlock.length === 0) {
      fields.push({
        field: "brands",
        label: "Brands to include or avoid?",
        reason: "Optional — leave blank to consider all reputable brands.",
      });
    }

    return ctx.llm.generateJSON<ClarificationField[]>({
      system:
        "You decide which clarification questions would most improve a product recommendation. " +
        "Prefer fewer questions over more.",
      user: JSON.stringify(parsed),
      intent: "needClarification",
      payload: fields,
    });
  };
