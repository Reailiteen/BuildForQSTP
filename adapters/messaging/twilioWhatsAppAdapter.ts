import { serverEnv } from "@/lib/env";

import type { WhatsAppAdapter } from "./types";

export class TwilioWhatsAppAdapter implements WhatsAppAdapter {
  async sendMessage(to: string, body: string): Promise<{ providerMessageId: string }> {
    const params = new URLSearchParams({
      To: to,
      From: serverEnv.TWILIO_WHATSAPP_FROM,
      Body: body,
    });

    const credentials = Buffer.from(
      `${serverEnv.TWILIO_ACCOUNT_SID}:${serverEnv.TWILIO_AUTH_TOKEN}`,
    ).toString("base64");

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${serverEnv.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${credentials}`,
        },
        body: params.toString(),
      },
    );

    if (!response.ok) {
      throw new Error(`Twilio send failed with HTTP ${response.status}`);
    }

    const data = (await response.json()) as { sid?: string };
    if (!data.sid) {
      throw new Error("Twilio response did not include a MessageSid.");
    }

    return { providerMessageId: data.sid };
  }
}
