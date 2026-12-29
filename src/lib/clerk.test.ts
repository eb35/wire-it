import { describe, expect, it } from "vitest";
import { fetchClerkPublishableKey, normalizeKey } from "./clerk";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("clerk runtime config", () => {
  it("accepts only pk_-prefixed publishable keys", () => {
    expect(normalizeKey("pk_live_abc")).toBe("pk_live_abc");
    expect(normalizeKey("pk_test_123")).toBe("pk_test_123");
    expect(normalizeKey("sk_live_nope")).toBe("");
    expect(normalizeKey("")).toBe("");
    expect(normalizeKey(null)).toBe("");
  });

  it("prefers the runtime /api/config key over a build-time fallback", async () => {
    const fetcher = (async () =>
      jsonResponse({ clerkPublishableKey: "pk_live_runtime" })) as typeof fetch;

    const key = await fetchClerkPublishableKey(fetcher, "pk_test_build");
    expect(key).toBe("pk_live_runtime");
  });

  it("falls back to build-time key when /api/config returns null or fails", async () => {
    const nullFetcher = (async () =>
      jsonResponse({ clerkPublishableKey: null })) as typeof fetch;
    expect(await fetchClerkPublishableKey(nullFetcher, "pk_test_build")).toBe("pk_test_build");

    const errorFetcher = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    expect(await fetchClerkPublishableKey(errorFetcher, "pk_test_build")).toBe("pk_test_build");
  });

  it("returns empty string when neither runtime nor build-time key is set", async () => {
    const nullFetcher = (async () =>
      jsonResponse({ clerkPublishableKey: null })) as typeof fetch;
    expect(await fetchClerkPublishableKey(nullFetcher, "")).toBe("");
  });
});
