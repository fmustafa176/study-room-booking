import "server-only";
import { randomUUID } from "node:crypto";
import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "./api";
import { CORRELATION_HEADER, requestLogger } from "./logger";
import type { Role } from "./types";

export const correlationIdOf = (headers: Headers) => headers.get(CORRELATION_HEADER) ?? randomUUID();

const fail = (status: number, message: string) => NextResponse.json({ error: { status, message } }, { status });

/** Checks the session role on the server, then forwards the call to the booking API. */
export async function forwardAs(role: Role, req: NextRequest, path: string, init: RequestInit = {}) {
  const correlationId = correlationIdOf(req.headers);
  const log = requestLogger(correlationId);

  const token = await getToken({ req });
  if (!token) {
    log.warn({ path }, "rejected: not logged in");
    return fail(401, "Please log in.");
  }
  if (token.role !== role) {
    log.warn({ path, role: token.role }, "rejected: wrong role");
    return fail(403, `Only ${role} accounts can do this.`);
  }

  try {
    const res = await apiFetch(path, { ...init, cache: "no-store", token: token.accessToken, correlationId });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return fail(502, "The booking service is not reachable. Please try again shortly.");
  }
}
