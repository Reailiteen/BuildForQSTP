import type { SlackAdapter } from "./types";

export class MockSlackAdapter implements SlackAdapter {
  async postMessage(channel: string, text: string): Promise<void> {
    console.log("[MockSlackAdapter] postMessage", { channel, text });
  }

  verifySignature(_: string, __: Headers): boolean {
    return true;
  }
}
