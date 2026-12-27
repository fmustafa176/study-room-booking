import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Availability from "@/components/Availability";
import { getResource, listResources } from "@/lib/api";

export const revalidate = 60; // ISR: rebuilt at most once a minute

type Props = { params: Promise<{ id: string }> };

// Runs at build or revalidation time, outside any user request, so it has its own log ID.
const isrOptions = () => ({ correlationId: `isr-${crypto.randomUUID()}`, next: { revalidate } });
const loadRoom = cache((id: string) => getResource(id, isrOptions()));

export async function generateStaticParams() {
  try {
    const { data } = await listResources({ limit: 50 }, isrOptions());
    return data.map(({ id }) => ({ id: String(id) }));
  } catch {
    return []; // API down during the build: pages are generated on first visit instead
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await loadRoom((await params).id);
  return { title: room?.name ?? "Room not found" };
}

export default async function ResourcePage({ params }: Props) {
  const room = await loadRoom((await params).id);
  if (!room) notFound();

  return (
    <>
      <Link href="/resources" className="link">All study rooms</Link>
      <article className="panel mt-5 max-w-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{room.name}</h1>
          <Availability available={room.available} />
        </div>
        {room.description && <p className="mt-3 text-muted">{room.description}</p>}
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
          <div><dt className="text-sm text-muted">Building</dt><dd className="font-medium">{room.building}</dd></div>
          <div><dt className="text-sm text-muted">Capacity</dt><dd className="font-medium">{room.capacity}</dd></div>
        </dl>
        {room.available && (
          <Link href={`/dashboard?resourceId=${encodeURIComponent(room.id)}`} className="btn mt-6">Book this room</Link>
        )}
      </article>
    </>
  );
}
