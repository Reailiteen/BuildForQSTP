import { createHmac } from "node:crypto";

import { NextResponse } from "next/server";

import { serverEnv } from "@/lib/env";
import { handleSlashCommand } from "@/services/slackAgentService";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    text?: string;
    requestedBy?: string;
    userId?: string;
  };

  if (!body.text) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const rawBody = new URLSearchParams({
    command: "/qstp",
    text: body.text,
    user_name: body.requestedBy ?? "demo-operator",
    user_id: body.userId ?? "UDEMO",
  }).toString();

  const signature = `v0=${createHmac("sha256", serverEnv.SLACK_SIGNING_SECRET)
    .update(`v0:${timestamp}:${rawBody}`)
    .digest("hex")}`;

  const headers = new Headers({
    "x-slack-request-timestamp": timestamp,
    "x-slack-signature": signature,
  });

  try {
    const result = await handleSlashCommand(rawBody, headers);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error) {
    return NextResponse.json(
      {
        error: "SLACK_SIMULATION_FAILED",
        message: error instanceof Error ? error.message : "Unknown Slack simulation error",
      },
      { status: 500 },
    );
  }
}
