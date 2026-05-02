import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { markGeneratedContentPublished } from "@/services/contentService";

export async function POST(request: Request) {
  const body = (await request.json()) as { contentId?: string };

  if (!body.contentId) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    const content = await markGeneratedContentPublished(body.contentId);
    revalidatePath("/content-studio");
    if (content.review_card_id) {
      revalidatePath(`/review-cards/${content.review_card_id}`);
    }
    return NextResponse.json(content);
  } catch (error) {
    return NextResponse.json(
      {
        error: "PUBLISH_FAILED",
        message: error instanceof Error ? error.message : "Unknown publish error",
      },
      { status: 500 },
    );
  }
}
