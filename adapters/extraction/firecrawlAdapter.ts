import { normalizeAndHash } from "@/lib/hash";

import type { ExtractionAdapter } from "./types";

const FIRECRAWL_URL = "https://api.firecrawl.dev/v1/scrape";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class FirecrawlAdapter implements ExtractionAdapter {
  constructor(private readonly apiKey: string) {}

  async extract(url: string): Promise<{ text: string | null; hash: string; fetchedAt: Date }> {
    const fetchedAt = new Date();

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch(FIRECRAWL_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            url,
            formats: ["markdown"],
            onlyMainContent: true,
          }),
        });

        if (response.status === 429 && attempt === 0) {
          await delay(2000);
          continue;
        }

        if (!response.ok) {
          throw new Error(`Firecrawl HTTP ${response.status}`);
        }

        const data = (await response.json()) as {
          data?: {
            markdown?: string | null;
            content?: string | null;
          };
        };

        const text = data.data?.markdown ?? data.data?.content ?? null;
        return {
          text,
          hash: normalizeAndHash(text ?? ""),
          fetchedAt,
        };
      } catch (error) {
        if (attempt === 1) {
          console.error("Firecrawl extraction failed", { url, error });
        }
      }
    }

    return {
      text: null,
      hash: normalizeAndHash(""),
      fetchedAt,
    };
  }
}
