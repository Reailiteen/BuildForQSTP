import { serverEnv } from "@/lib/env";

import { FirecrawlAdapter } from "./firecrawlAdapter";
import { MockExtractionAdapter } from "./mockExtractionAdapter";
import type { ExtractionAdapter } from "./types";

let adapter: ExtractionAdapter | null = null;

function hasRealFirecrawlConfig() {
  return Boolean(serverEnv.FIRECRAWL_API_KEY && serverEnv.FIRECRAWL_API_KEY !== "dummy");
}

export function getExtractionAdapter(): ExtractionAdapter {
  if (!adapter) {
    adapter = hasRealFirecrawlConfig() ? new FirecrawlAdapter(serverEnv.FIRECRAWL_API_KEY) : new MockExtractionAdapter();
  }
  return adapter;
}
