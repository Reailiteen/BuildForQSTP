import { MockSocialPublisherAdapter } from "./mockSocialPublisherAdapter";
import type { SocialPublisherAdapter } from "./types";

let adapter: SocialPublisherAdapter | null = null;

export function getSocialPublisherAdapter(): SocialPublisherAdapter {
  if (!adapter) {
    adapter = new MockSocialPublisherAdapter();
  }
  return adapter;
}
