import { NextResponse } from "next/server";

import { parseStartupWorkbook } from "@/lib/excel";
import { createDefaultResourcesForStartup } from "@/services/resourceService";
import { bulkCreateStartups } from "@/services/startupService";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "MISSING_FILE" }, { status: 400 });
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "FILE_TOO_LARGE" }, { status: 413 });
  }

  if (file.type !== XLSX_MIME) {
    return NextResponse.json({ error: "INVALID_FILE_TYPE" }, { status: 415 });
  }

  try {
    const buffer = await file.arrayBuffer();
    const { startups, warnings } = parseStartupWorkbook(buffer);

    const startupResult = await bulkCreateStartups(startups);

    for (const startup of startupResult.rows) {
      const parsed = startups.find((row) => row.name.toLowerCase() === startup.name.toLowerCase());
      if (!parsed) continue;

      await createDefaultResourcesForStartup(startup.id, {
        website: parsed.website_url,
        linkedin: parsed.linkedin_url,
        instagram: parsed.instagram_url,
      });
    }

    // Note: this endpoint uses partial-failure semantics instead of a DB transaction.
    // If resource creation fails after startup insert, the created startups remain.
    // This keeps the API behavior explicit and avoids custom RPC transaction requirements in MVP.
    return NextResponse.json({
      created: startupResult.created,
      skipped: startupResult.skipped,
      warnings,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "IMPORT_FAILED",
        message: error instanceof Error ? error.message : "Unknown import error",
      },
      { status: 500 },
    );
  }
}
