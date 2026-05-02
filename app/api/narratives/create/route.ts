import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { createNarrativeReviewCard } from "@/services/narrativeService";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    title?: string;
    milestone_type?: string;
    included_startup_ids?: string[];
    portfolio_update_ids?: string[];
  };

  if (
    !body.title ||
    !body.milestone_type ||
    !Array.isArray(body.included_startup_ids) ||
    !Array.isArray(body.portfolio_update_ids)
  ) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    const card = await createNarrativeReviewCard({
      title: body.title,
      milestone_type: body.milestone_type,
      included_startup_ids: body.included_startup_ids,
      portfolio_update_ids: body.portfolio_update_ids,
    });
    revalidatePath("/dashboard");
    revalidatePath("/review-cards");
    return NextResponse.json(card);
  } catch (error) {
    return NextResponse.json(
      {
        error: "NARRATIVE_CREATE_FAILED",
        message: error instanceof Error ? error.message : "Unknown narrative create error",
      },
      { status: 500 },
    );
  }
}
