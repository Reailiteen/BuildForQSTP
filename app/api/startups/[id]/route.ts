import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { updateStartup } from "@/services/startupService";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  const body = (await request.json()) as {
    name?: string;
    description?: string | null;
    sector?: string | null;
    stage?: string | null;
    cohort?: string | null;
    assigned_owner_name?: string | null;
    founder_name?: string | null;
    founder_phone?: string | null;
    founder_email?: string | null;
    website_url?: string | null;
    linkedin_url?: string | null;
    instagram_url?: string | null;
    status?: string | null;
  };

  try {
    const startup = await updateStartup(params.id, {
      name: body.name ?? "",
      description: body.description ?? null,
      sector: body.sector ?? null,
      stage: body.stage ?? null,
      cohort: body.cohort ?? null,
      assigned_owner_name: body.assigned_owner_name ?? null,
      founder_name: body.founder_name ?? null,
      founder_phone: body.founder_phone ?? null,
      founder_email: body.founder_email ?? null,
      website_url: body.website_url ?? null,
      linkedin_url: body.linkedin_url ?? null,
      instagram_url: body.instagram_url ?? null,
      status: body.status ?? "active",
    });

    revalidatePath(`/startups/${params.id}`);
    revalidatePath("/startups");

    return NextResponse.json(startup);
  } catch (error) {
    return NextResponse.json(
      {
        error: "STARTUP_UPDATE_FAILED",
        message: error instanceof Error ? error.message : "Unknown startup update error",
      },
      { status: 500 },
    );
  }
}
