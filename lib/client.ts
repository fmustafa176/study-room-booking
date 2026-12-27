import { errorMessage } from "./errors";

export class RequestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Browser-side JSON request to this app's own route handlers. */
export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: { "content-type": "application/json" }, ...init });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new RequestError(res.status, errorMessage(body));
  return body as T;
}
