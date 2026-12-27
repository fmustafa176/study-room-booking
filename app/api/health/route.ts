import { apiFetch } from "@/lib/api";
import { requestLogger } from "@/lib/logger";
import { correlationIdOf } from "@/lib/route";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const correlationId = correlationIdOf(req.headers);
  const up = await apiFetch("/api/v1/resources?page=1&limit=1", { correlationId, cache: "no-store", timeoutMs: 5000 })
    .then((res) => res.ok)
    .catch(() => false);

  const status = up ? 200 : 503;
  requestLogger(correlationId).info({ status, api: up ? "up" : "down" }, "health check completed");
  return Response.json(
    {
      status: up ? "ok" : "degraded",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      dependencies: { api: up ? "up" : "down" },
    },
    { status, headers: { "cache-control": "no-store" } },
  );
}
