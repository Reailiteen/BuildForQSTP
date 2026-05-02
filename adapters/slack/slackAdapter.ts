import { createHmac, timingSafeEqual } from "node:crypto";

import { serverEnv } from "@/lib/env";

import type { SlackAdapter } from "./types";

export class RealSlackAdapter implements SlackAdapter {
  async postMessage(channel: string, text: string): Promise<void> {
    const response = await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        Authorization: `Bearer ${serverEnv.SLACK_BOT_TOKEN}`,
      },
      body: JSON.stringify({
        channel,
        text,
      }),
    });

    if (!response.ok) {
      throw new Error(`Slack post failed with HTTP ${response.status}`);
    }

    const data = (await response.json()) as { ok?: boolean; error?: string };
    if (!data.ok) {
      throw new Error(`Slack post failed: ${data.error ?? "unknown_error"}`);
    }
  }

  verifySignature(rawBody: string, headers: Headers): boolean {
    const timestamp = headers.get("x-slack-request-timestamp");
    const signature = headers.get("x-slack-signature");
    if (!timestamp || !signature) return false;

    if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) {
      return false;
    }

    const base = `v0:${timestamp}:${rawBody}`;
    const digest = createHmac("sha256", serverEnv.SLACK_SIGNING_SECRET).update(base).digest("hex");
    const expected = `v0=${digest}`;

    const expectedBuffer = Buffer.from(expected);
    const actualBuffer = Buffer.from(signature);
    if (expectedBuffer.length !== actualBuffer.length) {
      return false;
    }

    return timingSafeEqual(expectedBuffer, actualBuffer);
  }
}
