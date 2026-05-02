import { describe, expect, it } from "vitest";

import { computeImportanceScore } from "@/lib/scoring";
import { MILESTONE_TYPES } from "@/lib/zodSchemas";

describe("computeImportanceScore", () => {
  it("returns deterministic scores across milestone types", () => {
    const scores = MILESTONE_TYPES.map((milestone) =>
      computeImportanceScore({
        milestone_type: milestone,
        ai_confidence: 0.8,
        source_reliability: 0.8,
        freshness_days: 2,
        stage_relevance: 0.7,
        validation_status: "pending",
        strategic_impact_flag: true,
      }),
    );

    expect(scores.every((score) => score >= 0 && score <= 100)).toBe(true);
    expect(new Set(scores).size).toBeGreaterThan(3);
  });

  it("penalizes zero confidence and stale signals", () => {
    const lowScore = computeImportanceScore({
      milestone_type: "funding",
      ai_confidence: 0,
      source_reliability: 0.5,
      freshness_days: 120,
      stage_relevance: 0.5,
      validation_status: "pending",
      strategic_impact_flag: false,
    });

    const highScore = computeImportanceScore({
      milestone_type: "funding",
      ai_confidence: 1,
      source_reliability: 1,
      freshness_days: 0,
      stage_relevance: 1,
      validation_status: "confirmed",
      strategic_impact_flag: true,
    });

    expect(lowScore).toBeLessThan(highScore);
  });

  it("reduces score significantly for inaccurate validation", () => {
    const inaccurate = computeImportanceScore({
      milestone_type: "partnership",
      ai_confidence: 0.9,
      source_reliability: 0.9,
      freshness_days: 1,
      stage_relevance: 0.9,
      validation_status: "inaccurate",
      strategic_impact_flag: true,
    });

    const confirmed = computeImportanceScore({
      milestone_type: "partnership",
      ai_confidence: 0.9,
      source_reliability: 0.9,
      freshness_days: 1,
      stage_relevance: 0.9,
      validation_status: "confirmed",
      strategic_impact_flag: true,
    });

    expect(inaccurate).toBeLessThan(confirmed);
  });
});
