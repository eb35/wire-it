export type RuntimeConfig = {
  clerkPublishableKey?: unknown;
};

const buildTimeKey = normalizeKey(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);

let resolvedKey = buildTimeKey;

export function normalizeKey(value: unknown): string {
  return typeof value === "string" && value.startsWith("pk_") ? value : "";
}

export function getClerkPublishableKey(): string {
  return resolvedKey;
}

export function isClerkEnabled(): boolean {
  return resolvedKey.startsWith("pk_");
}

export async function fetchClerkPublishableKey(
  fetcher: typeof fetch = fetch,
  fallbackKey: string = buildTimeKey,
  timeoutMs = 4000,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher("/api/config", {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) return normalizeKey(fallbackKey);
    const data = (await response.json()) as RuntimeConfig;
    const runtimeKey = normalizeKey(data?.clerkPublishableKey);
    return runtimeKey || normalizeKey(fallbackKey);
  } catch {
    return normalizeKey(fallbackKey);
  } finally {
    clearTimeout(timer);
  }
}

export async function loadClerkConfig(): Promise<void> {
  resolvedKey = await fetchClerkPublishableKey();
}
