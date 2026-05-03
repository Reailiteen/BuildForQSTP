import { NextResponse } from "next/server";

import { serverEnv } from "@/lib/env";

function isPlaceholder(value: string) {
  return !value || value === "dummy";
}

async function probeHead(url: string, timeoutMs = 3000): Promise<"ok" | "degraded"> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(url, { method: "HEAD", signal: controller.signal });
    clearTimeout(timer);
    return response.status < 500 ? "ok" : "degraded";
  } catch {
    return "degraded";
  }
}

export async function GET() {
  const simulateAgents = serverEnv.SIMULATE_AGENTS === "true";

  const [twilioStatus, slackStatus] = await Promise.all([
    simulateAgents
      ? "ok"
      : isPlaceholder(serverEnv.TWILIO_ACCOUNT_SID) || isPlaceholder(serverEnv.TWILIO_AUTH_TOKEN)
      ? "degraded"
      : probeHead("https://api.twilio.com"),
    simulateAgents
      ? "ok"
      : isPlaceholder(serverEnv.SLACK_BOT_TOKEN) || isPlaceholder(serverEnv.SLACK_SIGNING_SECRET)
      ? "degraded"
      : probeHead("https://slack.com"),
  ]);

  const fireworksStatus = isPlaceholder(serverEnv.FIREWORKS_API_KEY) ? "degraded" : "ok";
  const firecrawlStatus = isPlaceholder(serverEnv.FIRECRAWL_API_KEY) ? "degraded" : "ok";

  const checks = [
    {
      name: "twilio",
      status: twilioStatus,
      detail: simulateAgents ? "simulation_mode" : twilioStatus === "ok" ? "reachable" : "missing_or_unreachable",
    },
    {
      name: "slack",
      status: slackStatus,
      detail: simulateAgents ? "simulation_mode" : slackStatus === "ok" ? "reachable" : "missing_or_unreachable",
    },
    {
      name: "fireworks",
      status: fireworksStatus,
      detail: fireworksStatus === "ok" ? "key_present" : "missing_or_placeholder_key",
    },
    {
      name: "firecrawl",
      status: firecrawlStatus,
      detail: firecrawlStatus === "ok" ? "key_present" : "missing_or_placeholder_key",
    },
  ];

  return NextResponse.json({
    status: checks.some((c) => c.status === "degraded") ? "degraded" : "ok",
    checks,
  });
}
