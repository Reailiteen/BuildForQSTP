import { describe, expect, it } from "vitest";

import { EmbargoActiveError, evaluatePublishGuards, NotValidatedError } from "@/lib/publishGuards";

describe("evaluatePublishGuards", () => {
  it("excludes rejected startups while allowing approved ones", () => {
    const result = evaluatePublishGuards({
      reviewCard: {
        id: "card-1",
        card_type: "multi_startup_narrative",
        created_at: null,
        portfolio_update_ids: ["update-1", "update-2"],
        qstp_status: "ready_for_content",
        startup_ids: ["startup-a", "startup-b"],
        suggested_action: null,
        summary: null,
        title: "Test",
        updated_at: null,
      },
      updates: [
        {
          id: "update-1",
          created_at: null,
          updated_at: null,
          startup_ids: ["startup-a"],
          signal_ids: [],
          title: "Approved update",
          summary: null,
          milestone_type: "partnership",
          importance_score: 90,
          confidence: 0.8,
          evidence: [],
          validation_status: "confirmed",
          public_participation_status: "approved",
          embargo_until: null,
          suggested_action: null,
          timeline_date: null,
        },
        {
          id: "update-2",
          created_at: null,
          updated_at: null,
          startup_ids: ["startup-b"],
          signal_ids: [],
          title: "Rejected update",
          summary: null,
          milestone_type: "partnership",
          importance_score: 82,
          confidence: 0.8,
          evidence: [],
          validation_status: "confirmed",
          public_participation_status: "rejected",
          embargo_until: null,
          suggested_action: null,
          timeline_date: null,
        },
      ],
    });

    expect(result.includedStartupIds).toEqual(["startup-a"]);
    expect(result.excludedStartupIds).toEqual(["startup-b"]);
  });

  it("throws for unconfirmed updates", () => {
    expect(() =>
      evaluatePublishGuards({
        reviewCard: {
          id: "card-1",
          card_type: "detected_update",
          created_at: null,
          portfolio_update_ids: ["update-1"],
          qstp_status: "ready_for_content",
          startup_ids: ["startup-a"],
          suggested_action: null,
          summary: null,
          title: "Test",
          updated_at: null,
        },
        updates: [
          {
            id: "update-1",
            created_at: null,
            updated_at: null,
            startup_ids: ["startup-a"],
            signal_ids: [],
            title: "Pending update",
            summary: null,
            milestone_type: "funding",
            importance_score: 95,
            confidence: 0.9,
            evidence: [],
            validation_status: "pending",
            public_participation_status: "approved",
            embargo_until: null,
            suggested_action: null,
            timeline_date: null,
          },
        ],
      }),
    ).toThrow(NotValidatedError);
  });

  it("throws for active embargoes", () => {
    expect(() =>
      evaluatePublishGuards({
        now: new Date("2026-05-03T00:00:00.000Z"),
        reviewCard: {
          id: "card-1",
          card_type: "detected_update",
          created_at: null,
          portfolio_update_ids: ["update-1"],
          qstp_status: "ready_for_content",
          startup_ids: ["startup-a"],
          suggested_action: null,
          summary: null,
          title: "Test",
          updated_at: null,
        },
        updates: [
          {
            id: "update-1",
            created_at: null,
            updated_at: null,
            startup_ids: ["startup-a"],
            signal_ids: [],
            title: "Embargoed update",
            summary: null,
            milestone_type: "award_recognition",
            importance_score: 74,
            confidence: 0.75,
            evidence: [],
            validation_status: "confirmed",
            public_participation_status: "approved",
            embargo_until: "2026-05-04T00:00:00.000Z",
            suggested_action: null,
            timeline_date: null,
          },
        ],
      }),
    ).toThrow(EmbargoActiveError);
  });
});
