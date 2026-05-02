import { randomUUID } from "node:crypto";

import type { SocialPublisherAdapter } from "./types";

export class MockSocialPublisherAdapter implements SocialPublisherAdapter {
  async publish(): Promise<{ status: "mock_published"; url: string }> {
    return {
      status: "mock_published",
      url: `https://mock.local/post/${randomUUID()}`,
    };
  }
}
