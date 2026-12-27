import type { NextRequest } from "next/server";
import { forwardAs } from "@/lib/route";

export const GET = (req: NextRequest) => forwardAs("student", req, "/api/v1/bookings/mine");

export const POST = async (req: NextRequest) =>
  forwardAs("student", req, "/api/v1/bookings", { method: "POST", body: await req.text() });
