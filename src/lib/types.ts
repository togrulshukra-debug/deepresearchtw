/**
 * Shared domain types for the Product DeepResearch Agent.
 * These types are deliberately kept independent from Prisma so the agent
 * pipeline can be tested without a database.
 */

export type Region = "US" | "UK" | "EU" | "GLOBAL";
export type Currency = "USD" | "GBP" | "EUR";

export interface ParsedQuery {
  rawQuery: string;
  category: string;
  budgetMax?: number;
  budgetCurrency?: Currency;
  region: Region;
  useCases: string[];
  mustHaves: string[];
  brandAllow: string[];
  brandBlock: string[];
  /** 0-100 confidence in the parse result */
  confidence: number;
}

export interface ClarificationField {
  field: "budget" | "region" | "useCase" | "mustHaves" | "brands";
  label: string;
  reason: string;
}

export interface CandidateProduct {
  name: string;
  brand: string;
  category: string;
  estimatedPriceRange?: string;
}

export type SourceType =
  | "manufacturer"
  | "review"
  | "retailer"
  | "comparison"
  | "forum"
  | "other";

export interface SourceRef {
  title: string;
  url: string;
  type: SourceType;
  extractedClaim: string;
}

export interface ExtractedProduct {
  name: string;
  brand: string;
  category: string;
  priceRange: string;
  imageUrl?: string;
  productUrl?: string;
  keySpecs: Record<string, string>;
  pros: string[];
  cons: string[];
  bestFor: string[];
  sources: SourceRef[];
}

export interface RankedProduct extends ExtractedProduct {
  rank: number;
  score: number;
  reasoning: string;
}

export interface ComparisonTable {
  columns: string[];
  rows: { product: string; values: Record<string, string> }[];
}

export interface BuyingGuideEntry {
  audience: string;
  pick: string;
  why: string;
}

export interface AvoidEntry {
  name: string;
  reason: string;
}

export interface ResearchReportPayload {
  title: string;
  summary: string;
  finalRecommendation: string;
  confidenceScore: number;
  products: RankedProduct[];
  comparison: ComparisonTable;
  buyingGuide: BuyingGuideEntry[];
  avoid: AvoidEntry[];
}

/** Stages of the pipeline, in order. */
export const PIPELINE_STAGES = [
  "understanding",
  "clarification",
  "discovery",
  "sources",
  "extraction",
  "comparison",
  "ranking",
  "report",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export interface ProgressEvent {
  stage: PipelineStage | "error";
  status: "started" | "done" | "error";
  message?: string;
  at: string; // ISO date
  data?: unknown;
}

export interface SearchHit {
  title: string;
  url: string;
  snippet: string;
  domain: string;
}

/** Wire shape returned by GET /api/research/status/[queryId]. */
export interface ReportStatusResponse {
  status: "pending" | "running" | "completed" | "failed";
  reportId?: string;
  progress: ProgressEvent[];
}
