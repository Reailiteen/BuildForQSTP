import type { MilestoneType, ValidationStatus } from "@/lib/zodSchemas";

const MILESTONE_BASE_WEIGHT: Record<MilestoneType, number> = {
  funding: 95,
  revenue_traction: 88,
  poc_pilot: 90,
  partnership: 85,
  product_launch: 75,
  hiring_growth: 60,
  award_recognition: 70,
  media_mention: 60,
  event_participation: 45,
  expansion: 78,
  ip_patent: 82,
  grant_subsidy: 80,
  risk_issue: 65,
  low_activity: 40,
  manual_post_request: 80,
};

const VALIDATION_FACTOR: Record<ValidationStatus, number> = {
  pending: 70,
  confirmed: 100,
  needs_edits: 60,
  inaccurate: 10,
  internal_only: 15,
};

export type ImportanceScoreInput = {
  milestone_type: MilestoneType;
  ai_confidence: number;
  source_reliability: number;
  freshness_days: number;
  stage_relevance: number;
  validation_status: ValidationStatus;
  strategic_impact_flag: boolean;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function freshnessScore(freshnessDays: number): number {
  const days = clamp(freshnessDays, 0, 60);
  return clamp(100 - days * 2, 0, 100);
}

export function computeImportanceScore(input: ImportanceScoreInput): number {
  const milestone = MILESTONE_BASE_WEIGHT[input.milestone_type];
  const strategicImpact = input.strategic_impact_flag ? 100 : 40;
  const sourceReliability = clamp(input.source_reliability * 100, 0, 100);
  const freshness = freshnessScore(input.freshness_days);
  const stageRelevance = clamp(input.stage_relevance * 100, 0, 100);
  const validation = VALIDATION_FACTOR[input.validation_status];
  const confidence = clamp(input.ai_confidence * 100, 0, 100);

  const score =
    milestone * 0.3 +
    strategicImpact * 0.2 +
    sourceReliability * 0.15 +
    freshness * 0.1 +
    stageRelevance * 0.1 +
    validation * 0.1 +
    confidence * 0.05;

  return clamp(Math.round(score * 10) / 10, 0, 100);
}
