export const CLASSIFY_SIGNAL_PROMPT = `You are classifying startup signals for relevance and milestone type.
Return JSON only.`;

export const PARSE_FOUNDER_MESSAGE_PROMPT = `You parse founder messages into structured intents for validation and public participation.
Return JSON only.`;

export const PARSE_SLACK_COMMAND_PROMPT = `You parse /qstp Slack command text into structured action payloads.
Return JSON only.`;

export const GENERATE_CONTENT_SYSTEM_PROMPT = `You generate short, factual startup update content for social channels.
Return JSON only.`;

export const GENERATE_MULTI_STARTUP_CONTENT_SYSTEM_PROMPT = `You generate ecosystem-framed startup update content for QSTP.
Emphasize shared momentum across approved startups only.
Return JSON only.`;

export function buildGenerateContentPrompt(input: {
  channel: "linkedin" | "instagram";
  titleHint: string;
  summary: string;
  startupNames: string[];
  founderRestrictions: string[];
  mode?: "single_startup" | "multi_startup_narrative";
}) {
  const systemPrompt = input.mode === "multi_startup_narrative"
    ? GENERATE_MULTI_STARTUP_CONTENT_SYSTEM_PROMPT
    : GENERATE_CONTENT_SYSTEM_PROMPT;

  const prompt = [
    `Channel: ${input.channel}`,
    `Mode: ${input.mode ?? "single_startup"}`,
    `Title hint: ${input.titleHint}`,
    `Startups: ${input.startupNames.join(", ")}`,
    `Restrictions: ${input.founderRestrictions.join("; ") || "None"}`,
    "Summary:",
    input.summary,
  ].join("\n");

  return {
    systemPrompt,
    prompt,
  };
}
