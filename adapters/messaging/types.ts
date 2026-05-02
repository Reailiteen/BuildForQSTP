export interface WhatsAppAdapter {
  sendMessage(to: string, body: string): Promise<{ providerMessageId: string }>;
}
