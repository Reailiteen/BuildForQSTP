export interface SlackAdapter {
  postMessage(channel: string, text: string): Promise<void>;
  verifySignature(rawBody: string, headers: Headers): boolean;
}
