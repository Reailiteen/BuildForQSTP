import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { normalizeAndHash } from "@/lib/hash";

import type { ExtractionAdapter, ExtractionResult } from "./types";

function sanitizeUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
}

export class MockExtractionAdapter implements ExtractionAdapter {
  async extract(url: string): Promise<ExtractionResult> {
    const fileName = `${sanitizeUrl(url)}.txt`;
    const fixturePath = join(process.cwd(), "fixtures", "extraction", fileName);

    let text = "Lorem ipsum startup update placeholder.";

    try {
      text = await readFile(fixturePath, "utf8");
    } catch {
      // Use fallback lorem text when no fixture exists.
    }

    return {
      text,
      hash: normalizeAndHash(text),
      fetchedAt: new Date(),
      unsupported: false,
    };
  }
}
