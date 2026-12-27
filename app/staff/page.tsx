import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Availability from "@/components/Availability";
import StatusForm from "@/components/StatusForm";
import { listResources } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { correlationIdOf } from "@/lib/route";

export const dynamic = "force-dynamic"; // SSR: depends on the session
export const metadata: Metadata = { title: "Staff" };

export default async function StaffPage() {
  // Second check on the server. proxy.ts already ran, but is not relied on alone.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/staff");
  if (session.user.role !== "staff") redirect("/forbidden");

  const { data } = await listResources(
    { limit: 50 },
    { correlationId: correlationIdOf(await headers()), cache: "no-store" },
  );

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Staff</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
        <StatusForm />
        <section className="panel overflow-x-auto">
          <h2 className="text-lg font-semibold">Room overview</h2>
          <table className="mt-3 w-full text-left">
            <thead className="text-sm text-muted">
              <tr><th className="py-2 pr-4 font-medium">Room</th><th className="py-2 pr-4 font-medium">Capacity</th><th className="py-2 font-medium">State</th></tr>
            </thead>
            <tbody>
              {data.map((room) => (
                <tr key={room.id} className="border-t border-line">
                  <td className="py-2.5 pr-4">{room.name}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{room.capacity}</td>
                  <td className="py-2.5"><Availability available={room.available} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
