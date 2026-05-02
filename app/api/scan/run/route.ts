import { NextResponse } from "next/server";

import { runScan } from "@/services/scanService";

export async function POST(request: Request) {
  if (request.headers.get("x-qstp-operator") !== "true") {
    return NextResponse.json({ error: "UNAUTHORIZED_OPERATOR" }, { status: 401 });
  }

  try {
    // Next.js 14 in this repo does not expose a stable background hook here,
    // so Phase 5 uses a fire-and-forget service call for demo-oriented async work.
    const result = await runScan();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: "SCAN_START_FAILED",
        message: error instanceof Error ? error.message : "Unknown scan error",
      },
      { status: 500 },
    );
  }
}
