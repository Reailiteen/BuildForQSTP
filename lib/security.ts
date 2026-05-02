import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyTwilioSignature(rawBody: string, signature: string | null, fullUrl: string, authToken: string) {
  if (!signature) return false;

  const params = new URLSearchParams(rawBody);
  const sorted = Array.from(params.entries()).sort(([left], [right]) => left.localeCompare(right));
  let payload = fullUrl;

  for (const [key, value] of sorted) {
    payload += key + value;
  }

  const expected = createHmac("sha1", authToken).update(payload).digest("base64");
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, actualBuffer);
}
