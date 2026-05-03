import Firecrawl, { SdkError } from "@mendable/firecrawl-js";

import { normalizeAndHash } from "@/lib/hash";

import type { ExtractionAdapter, ExtractionResult } from "./types";

const extractionSchema = {
  type: "object",
  properties: {
    company_name: { type: "string" },
    update_summary: { type: "string" },
    key_updates: {
      type: "array",
      items: { type: "string" },
    },
    source_kind: { type: "string" },
  },
  additionalProperties: true,
};

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeExtractedJson(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;

  const payload = value as {
    company_name?: unknown;
    update_summary?: unknown;
    key_updates?: unknown;
    source_kind?: unknown;
  };
  const lines: string[] = [];

  if (typeof payload.company_name === "string" && payload.company_name.trim().length > 0) {
    lines.push(`Company: ${payload.company_name.trim()}`);
  }
  if (typeof payload.update_summary === "string" && payload.update_summary.trim().length > 0) {
    lines.push(`Summary: ${payload.update_summary.trim()}`);
  }
  if (typeof payload.source_kind === "string" && payload.source_kind.trim().length > 0) {
    lines.push(`Source kind: ${payload.source_kind.trim()}`);
  }
  if (Array.isArray(payload.key_updates)) {
    const updates = payload.key_updates.filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0);
    if (updates.length > 0) {
      lines.push(`Key updates: ${updates.join(" | ")}`);
    }
  }

  return lines.length > 0 ? lines.join("\n") : null;
}

function isUnsupportedPlatformError(error: unknown, status: number | undefined) {
  if (status !== 403) return false;
  if (!(error instanceof Error)) return false;
  return error.message.toLowerCase().includes("do not support this site");
}

export class FirecrawlAdapter implements ExtractionAdapter {
  private readonly app: Firecrawl;

  constructor(private readonly apiKey: string) {
    this.app = new Firecrawl({ apiKey: this.apiKey });
  }

  async extract(url: string): Promise<ExtractionResult> {
    const fetchedAt = new Date();

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const document = await this.app.scrape(url, {
          formats: [
            "markdown",
            {
              type: "json",
              schema: extractionSchema,
              prompt:
                "Extract the company name and any concrete startup milestones, partnerships, launches, grants, hiring or traction updates.",
            },
          ],
          onlyMainContent: true,
          timeout: 60_000,
          maxAge: 0,
          proxy: "auto",
        });

        const markdown = document.markdown?.trim() ?? "";
        const extractedJson = normalizeExtractedJson(document.json);
        const text = [markdown, extractedJson].filter((part) => Boolean(part)).join("\n\n").trim();

        return {
          text: text.length > 0 ? text : null,
          hash: normalizeAndHash(text),
          fetchedAt,
          unsupported: false,
        };
      } catch (error) {
        const status = error instanceof SdkError ? error.status : undefined;
        if (isUnsupportedPlatformError(error, status)) {
          return {
            text: null,
            hash: normalizeAndHash(""),
            fetchedAt,
            unsupported: true,
            note: "Firecrawl does not support this platform",
          };
        }

        const shouldRetry = attempt === 0 && (status === 429 || (status !== undefined && status >= 500));
        if (shouldRetry) {
          await delay(2000);
          continue;
        }

        if (attempt === 1 || !shouldRetry) {
          console.error("Firecrawl extraction failed", { url, status, error });
        }
      }
    }

    return {
      text: null,
      hash: normalizeAndHash(""),
      fetchedAt,
      unsupported: false,
      note: "Firecrawl extraction returned no content",
    };
  }
}
