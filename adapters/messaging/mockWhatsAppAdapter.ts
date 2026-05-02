import { randomUUID } from "node:crypto";

import type { WhatsAppAdapter } from "./types";

export class MockWhatsAppAdapter implements WhatsAppAdapter {
  async sendMessage(to: string, body: string): Promise<{ providerMessageId: string }> {
    const providerMessageId = `mock-${randomUUID()}`;

    console.log("[MockWhatsAppAdapter] sendMessage", { to, body, providerMessageId });

    return { providerMessageId };
  }
}
