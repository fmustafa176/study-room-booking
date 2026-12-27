// Next.js 16 renamed the `middleware.ts` convention to `proxy.ts`. This is the app's middleware.
import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { CORRELATION_HEADER, requestLogger } from "@/lib/logger";

const VALID_ID = /^[\w.-]{1,128}$/;

async function authRedirect(req: NextRequest): Promise<URL | null> {
  const { pathname, search } = req.nextUrl;
  const staffOnly = /^\/staff(\/|$)/.test(pathname);
  if (!staffOnly && !/^\/dashboard(\/|$)/.test(pathname)) return null;

  const token = await getToken({ req });
  if (!token) {
    const login = new URL("/login", req.url);
    login.searchParams.set("callbackUrl", pathname + search);
    return login;
  }
  return staffOnly && token.role !== "staff" ? new URL("/forbidden", req.url) : null;
}

export async function proxy(req: NextRequest) {
  const given = req.headers.get(CORRELATION_HEADER);
  const correlationId = given && VALID_ID.test(given) ? given : crypto.randomUUID();
  const log = requestLogger(correlationId);
  log.info({ method: req.method, path: req.nextUrl.pathname }, "request received");

  const target = await authRedirect(req);
  let res: NextResponse;
  if (target) {
    log.info({ to: target.pathname }, "redirected by auth check");
    res = NextResponse.redirect(target);
  } else {
    const headers = new Headers(req.headers);
    headers.set(CORRELATION_HEADER, correlationId);
    res = NextResponse.next({ request: { headers } });
  }
  res.headers.set(CORRELATION_HEADER, correlationId);
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
