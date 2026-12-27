import type { NextRequest } from "next/server";
import { forwardAs } from "@/lib/route";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return forwardAs("staff", req, `/api/v1/bookings/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: await req.text(),
  });
}
