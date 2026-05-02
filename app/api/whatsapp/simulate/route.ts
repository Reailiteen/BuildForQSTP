import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { handleInboundMessage } from "@/services/whatsappAgentService";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    from?: string;
    message?: string;
  };

  if (!body.from || !body.message) {
    return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  try {
    await handleInboundMessage({
      providerMessageId: `sim-${crypto.randomUUID()}`,
      from: body.from,
      body: body.message,
    });
    revalidatePath("/agents");
    revalidatePath("/review-cards");
    revalidatePath("/content-studio");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: "SIMULATION_FAILED",
        message: error instanceof Error ? error.message : "Unknown simulation error",
      },
      { status: 500 },
    );
  }
}
