import { revalidatePath } from "next/cache";

import { serverEnv } from "@/lib/env";
import { verifyTwilioSignature } from "@/lib/security";
import { handleInboundMessage } from "@/services/whatsappAgentService";

function twimlResponse() {
  return new Response("<Response></Response>", {
    status: 200,
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
    },
  });
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-twilio-signature");
  if (!verifyTwilioSignature(rawBody, signature, request.url, serverEnv.TWILIO_AUTH_TOKEN)) {
    return new Response(null, { status: 403 });
  }

  const form = new URLSearchParams(rawBody);
  const providerMessageId = form.get("MessageSid");
  const from = form.get("From");
  const body = form.get("Body");

  if (!providerMessageId || !from || !body) {
    return twimlResponse();
  }

  void handleInboundMessage({
    providerMessageId,
    from,
    body,
  })
    .then(() => {
      revalidatePath("/agents");
      revalidatePath("/review-cards");
      revalidatePath("/content-studio");
    })
    .catch((error) => {
      console.error("WhatsApp webhook processing failed", error);
    });

  return twimlResponse();
}
