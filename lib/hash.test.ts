import { describe, expect, it } from "vitest";

import { normalizeAndHash } from "@/lib/hash";

describe("normalizeAndHash", () => {
  it("normalizes case and whitespace before hashing", () => {
    const a = normalizeAndHash("  Hello   WORLD  ");
    const b = normalizeAndHash("hello world");

    expect(a).toBe(b);
  });

  it("produces a stable sha256 hex hash", () => {
    const result = normalizeAndHash("qstp radar");
    expect(result).toMatch(/^[a-f0-9]{64}$/);
    expect(result).toBe(normalizeAndHash("qstp radar"));
  });
});
