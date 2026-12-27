import { listResources } from "@/lib/api";
import { correlationIdOf } from "@/lib/route";

/** Room options for the booking form. */
export async function GET(req: Request) {
  try {
    const rooms = await listResources({ limit: 50 }, { correlationId: correlationIdOf(req.headers), cache: "no-store" });
    return Response.json(rooms);
  } catch {
    return Response.json({ error: { status: 502, message: "Study rooms could not be loaded." } }, { status: 502 });
  }
}
