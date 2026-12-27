import "server-only";
import { CORRELATION_HEADER, requestLogger } from "./logger";
import type { Page, Resource } from "./types";

interface ApiOptions extends RequestInit {
  correlationId: string;
  token?: string;
  timeoutMs?: number;
}

/** Calls the booking API and logs the call with the request's correlation ID. */
export async function apiFetch(path: string, { correlationId, token, timeoutMs = 15_000, ...init }: ApiOptions) {
  const base = process.env.API_BASE_URL?.replace(/\/$/, "");
  if (!base) throw new Error("API_BASE_URL is not set");

  const log = requestLogger(correlationId);
  const method = init.method ?? "GET";
  const started = Date.now();
  try {
    const res = await fetch(`${base}${path}`, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        [CORRELATION_HEADER]: correlationId,
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    });
    log.info({ method, path, status: res.status, ms: Date.now() - started }, "api call");
    return res;
  } catch (err) {
    log.error({ method, path, ms: Date.now() - started, err }, "api call failed");
    throw err;
  }
}

export async function listResources(
  { page = 1, limit = 6, q = "" }: { page?: number; limit?: number; q?: string },
  options: ApiOptions,
): Promise<Page<Resource>> {
  const query = new URLSearchParams({ page: String(page), limit: String(limit), q });
  const res = await apiFetch(`/api/v1/resources?${query}`, options);
  if (!res.ok) throw new Error(`Could not load study rooms (${res.status})`);
  return res.json();
}

/** Returns null when the API answers 404. */
export async function getResource(id: string, options: ApiOptions): Promise<Resource | null> {
  const res = await apiFetch(`/api/v1/resources/${encodeURIComponent(id)}`, options);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Could not load study room (${res.status})`);
  const body = await res.json();
  return body.data ?? body;
}
