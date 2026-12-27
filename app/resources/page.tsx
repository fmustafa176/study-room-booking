import type { Metadata } from "next";
import Form from "next/form";
import { headers } from "next/headers";
import Link from "next/link";
import ResourceCard from "@/components/ResourceCard";
import { listResources } from "@/lib/api";
import { correlationIdOf } from "@/lib/route";

export const dynamic = "force-dynamic"; // SSR, never cached
export const metadata: Metadata = { title: "Study rooms" };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function ResourcesPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const page = Math.max(1, Number.parseInt(String(params.page), 10) || 1);
  const { data, meta } = await listResources(
    { page, q },
    { correlationId: correlationIdOf(await headers()), cache: "no-store" },
  );
  const href = (n: number) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(n) })}`;

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Study rooms</h1>
      <Form action="/resources" className="mt-6 flex max-w-xl gap-2" role="search">
        <label htmlFor="q" className="sr-only">Search rooms</label>
        <input id="q" key={q} name="q" type="search" defaultValue={q} placeholder="Room name or building" className="field" />
        <button className="btn">Search</button>
      </Form>

      <p className="mt-6 text-muted">
        {meta.total} {meta.total === 1 ? "room" : "rooms"}{q && <> matching “{q}”</>}
      </p>

      {data.length > 0 ? (
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((room) => <li key={room.id}><ResourceCard resource={room} /></li>)}
        </ul>
      ) : (
        <p className="panel mt-3">
          No rooms to show here. <Link href="/resources" className="link">See all rooms</Link>
        </p>
      )}

      {meta.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center gap-4">
          {page > 1 && <Link href={href(page - 1)} className="btn-plain">Previous</Link>}
          <span className="text-muted">Page {meta.page} of {meta.totalPages}</span>
          {page < meta.totalPages && <Link href={href(page + 1)} className="btn-plain">Next</Link>}
        </nav>
      )}
    </>
  );
}
