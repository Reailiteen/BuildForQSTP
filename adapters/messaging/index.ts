import { serverEnv } from "@/lib/env";

import { MockWhatsAppAdapter } from "./mockWhatsAppAdapter";
import { TwilioWhatsAppAdapter } from "./twilioWhatsAppAdapter";
import type { WhatsAppAdapter } from "./types";

let adapter: WhatsAppAdapter | null = null;

function hasRealTwilioConfig() {
  if (serverEnv.SIMULATE_AGENTS === "true") {
    return false;
  }

  return [
    serverEnv.TWILIO_ACCOUNT_SID,
    serverEnv.TWILIO_AUTH_TOKEN,
    serverEnv.TWILIO_WHATSAPP_FROM,
  ].every((value) => value && value !== "dummy");
}

export function getWhatsAppAdapter(): WhatsAppAdapter {
  if (!adapter) {
    adapter = hasRealTwilioConfig() ? new TwilioWhatsAppAdapter() : new MockWhatsAppAdapter();
  }
  return adapter;
}
