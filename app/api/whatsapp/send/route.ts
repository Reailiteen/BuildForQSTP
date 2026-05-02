import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { sendValidationRequest } from "@/services/whatsappAgentService";

export async function POST(request: Request) {
  const body = (await request.json()) as { reviewCardId?: string };

  if (!body.reviewCardId) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    await sendValidationRequest(body.reviewCardId);
    revalidatePath(`/review-cards/${body.reviewCardId}`);
    revalidatePath("/agents");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: "WHATSAPP_SEND_FAILED",
        message: error instanceof Error ? error.message : "Unknown WhatsApp send error",
      },
      { status: 500 },
    );
  }
}
