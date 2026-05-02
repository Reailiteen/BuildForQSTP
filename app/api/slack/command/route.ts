import { NextResponse } from "next/server";

import { handleSlashCommand } from "@/services/slackAgentService";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const result = await handleSlashCommand(rawBody, request.headers);
  return NextResponse.json(result.body, { status: result.status });
}
