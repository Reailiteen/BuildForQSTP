import { describe, expect, it } from "vitest";

import { buildGenerateContentPrompt } from "@/adapters/ai/prompts";

describe("buildGenerateContentPrompt", () => {
  it("builds the single-startup prompt", () => {
    expect(
      buildGenerateContentPrompt({
        channel: "linkedin",
        titleHint: "Single startup update",
        summary: "A verified partnership milestone.",
        startupNames: ["MediPulse"],
        founderRestrictions: [],
      }),
    ).toMatchInlineSnapshot(`
      {
        "prompt": "Channel: linkedin
      Mode: single_startup
      Title hint: Single startup update
      Startups: MediPulse
      Restrictions: None
      Summary:
      A verified partnership milestone.",
        "systemPrompt": "You generate short, factual startup update content for social channels.
      Return JSON only.",
      }
    `);
  });

  it("builds the multi-startup narrative prompt", () => {
    expect(
      buildGenerateContentPrompt({
        channel: "instagram",
        titleHint: "QSTP momentum",
        summary: "Two approved startups are showing shared traction.",
        startupNames: ["NexaMind", "GreenCurrent"],
        founderRestrictions: ["Omit GreenCurrent from public content."],
        mode: "multi_startup_narrative",
      }),
    ).toMatchInlineSnapshot(`
      {
        "prompt": "Channel: instagram
      Mode: multi_startup_narrative
      Title hint: QSTP momentum
      Startups: NexaMind, GreenCurrent
      Restrictions: Omit GreenCurrent from public content.
      Summary:
      Two approved startups are showing shared traction.",
        "systemPrompt": "You generate ecosystem-framed startup update content for QSTP.
      Emphasize shared momentum across approved startups only.
      Return JSON only.",
      }
    `);
  });
});
