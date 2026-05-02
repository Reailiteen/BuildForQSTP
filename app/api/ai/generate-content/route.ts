import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import {
  EmbargoActiveError,
  generateDraftForReviewCard,
  NoEligibleStartupsError,
  NotValidatedError,
} from "@/services/contentService";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    reviewCardId?: string;
    channel?: "linkedin" | "instagram";
  };

  if (!body.reviewCardId || !body.channel) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    const content = await generateDraftForReviewCard(body.reviewCardId, body.channel);
    revalidatePath("/content-studio");
    revalidatePath("/review-cards");
    revalidatePath(`/review-cards/${body.reviewCardId}`);
    return NextResponse.json(content);
  } catch (error) {
    if (
      error instanceof EmbargoActiveError ||
      error instanceof NotValidatedError ||
      error instanceof NoEligibleStartupsError
    ) {
      return NextResponse.json({ error: error.code, message: error.message }, { status: 422 });
    }

    return NextResponse.json(
      {
        error: "CONTENT_GENERATION_FAILED",
        message: error instanceof Error ? error.message : "Unknown content generation error",
      },
      { status: 500 },
    );
  }
}
