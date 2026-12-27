import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import ResourceCard from "@/components/ResourceCard";
import RoomSearch from "@/components/RoomSearch";
import { listResources } from "@/lib/api";
import { buildingColour, byBuilding } from "@/lib/buildings";
import { correlationIdOf } from "@/lib/route";

export const dynamic = "force-dynamic"; // SSR, never cached
export const metadata: Metadata = { title: "Study rooms" };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function ResourcesPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const page = Math.max(1, Number.parseInt(String(params.page), 10) || 1);
  const { data, meta } = await listResources(
    { page, q, limit: 8 },
    { correlationId: correlationIdOf(await headers()), cache: "no-store" },
  );
  const href = (n: number) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(n) })}`;

  return (
    <>
      <h1>Study rooms</h1>
      <div className="mt-8"><RoomSearch q={q} /></div>
      <p className="mt-8">
        {meta.total} {meta.total === 1 ? "room" : "rooms"}
        {q && <> matching “{q}”. <Link href="/resources" className="link">Clear search</Link></>}
      </p>

      {data.length === 0 && (
        <p className="mt-4 max-w-lg text-lg">Nothing here. Check the spelling, or search for part of a building name such as “library”.</p>
      )}
      {byBuilding(data).map(([building, rooms]) => (
        <section key={building} className="mt-8">
          <h2 style={{ backgroundColor: buildingColour(building) }} className="px-4 py-2.5 text-white">{building}</h2>
          <ul className="divide-y divide-line border-b border-line sm:px-4">
            {rooms.map((room) => <li key={room.id}><ResourceCard resource={room} /></li>)}
          </ul>
        </section>
      ))}

      {meta.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center gap-5">
          {page > 1 && <Link href={href(page - 1)} className="btn-plain">Previous</Link>}
          <span>Page {meta.page} of {meta.totalPages}</span>
          {page < meta.totalPages && <Link href={href(page + 1)} className="btn-plain">Next</Link>}
        </nav>
      )}
    </>
  );
}
