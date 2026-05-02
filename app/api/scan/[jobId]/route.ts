import { NextResponse } from "next/server";

import { getScanJobStatus } from "@/services/scanService";

export async function GET(
  _request: Request,
  { params }: { params: { jobId: string } },
) {
  try {
    const job = await getScanJobStatus(params.jobId);
    if (!job) {
      return NextResponse.json({ error: "JOB_NOT_FOUND" }, { status: 404 });
    }

    return NextResponse.json(job);
  } catch (error) {
    return NextResponse.json(
      {
        error: "SCAN_STATUS_FAILED",
        message: error instanceof Error ? error.message : "Unknown scan status error",
      },
      { status: 500 },
    );
  }
}
