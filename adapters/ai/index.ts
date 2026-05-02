import { serverEnv } from "@/lib/env";

import { FireworksAdapter } from "./fireworksAdapter";
import { MockFireworksAdapter } from "./mockFireworksAdapter";
import type { AIAdapter } from "./types";

let adapter: AIAdapter | null = null;

export function getAIAdapter(): AIAdapter {
  if (adapter) return adapter;

  const useMock =
    process.env.USE_MOCK_AI === "true" ||
    !serverEnv.FIREWORKS_API_KEY ||
    serverEnv.FIREWORKS_API_KEY === "dummy" ||
    serverEnv.FIREWORKS_MODEL === "dummy";
  adapter = useMock ? new MockFireworksAdapter() : new FireworksAdapter();

  return adapter;
}
