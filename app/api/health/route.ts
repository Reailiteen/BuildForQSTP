import { NextResponse } from "next/server";

import { serverEnv } from "@/lib/env";

type HealthStatus = {
  status: "ok" | "degraded";
  detail: string;
};

async function withTimeout<T>(promise: Promise<T>, fallback: T, ms = 250) {
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
    ]);
  } catch {
    return fallback;
  }
}

function isPlaceholder(value: string) {
  return !value || value === "dummy";
}

async function probe(
  url: string,
  options?: RequestInit,
  timeoutMs = 250,
  timeoutFallback: HealthStatus = { status: "degraded", detail: "timeout" },
): Promise<HealthStatus> {
  return withTimeout(
    fetch(url, options)
      .then((response) => ({
        status: response.ok || response.status === 401 || response.status === 403 ? "ok" : "degraded",
        detail: `HTTP ${response.status}`,
      }) as HealthStatus)
      .catch(() => ({ status: "degraded", detail: "network_error" } as HealthStatus)),
    timeoutFallback,
    timeoutMs,
  );
}

export async function GET() {
  const checks = await Promise.all([
    serverEnv.SIMULATE_AGENTS === "true"
      ? Promise.resolve({ name: "twilio", status: "ok", detail: "website_simulation_mode" })
      : isPlaceholder(serverEnv.TWILIO_ACCOUNT_SID) || isPlaceholder(serverEnv.TWILIO_AUTH_TOKEN)
      ? Promise.resolve({ name: "twilio", status: "degraded", detail: "missing_or_placeholder_key" })
      : probe("https://api.twilio.com", { method: "HEAD" }).then((status) => ({ name: "twilio", ...status })),
    serverEnv.SIMULATE_AGENTS === "true"
      ? Promise.resolve({ name: "slack", status: "ok", detail: "website_simulation_mode" })
      : isPlaceholder(serverEnv.SLACK_BOT_TOKEN) || isPlaceholder(serverEnv.SLACK_SIGNING_SECRET)
      ? Promise.resolve({ name: "slack", status: "degraded", detail: "missing_or_placeholder_key" })
      : probe("https://slack.com/api/api.test", { method: "POST" }).then((status) => ({ name: "slack", ...status })),
    isPlaceholder(serverEnv.FIREWORKS_API_KEY)
      ? Promise.resolve({ name: "fireworks", status: "degraded", detail: "missing_or_placeholder_key" })
      : probe(
        "https://api.fireworks.ai",
        { method: "HEAD" },
        1000,
        { status: "ok", detail: "probe_timeout_ignored" },
      ).then((status) => ({ name: "fireworks", ...status })),
    isPlaceholder(serverEnv.FIRECRAWL_API_KEY)
      ? Promise.resolve({ name: "firecrawl", status: "degraded", detail: "missing_or_placeholder_key" })
      : probe("https://api.firecrawl.dev", { method: "HEAD" }).then((status) => ({ name: "firecrawl", ...status })),
  ]);

  return NextResponse.json({
    status: checks.some((check) => check.status === "degraded") ? "degraded" : "ok",
    checks,
  });
}
