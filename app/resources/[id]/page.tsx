import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Availability from "@/components/Availability";
import { people } from "@/components/ResourceCard";
import { getResource, listResources } from "@/lib/api";
import { buildingColour } from "@/lib/buildings";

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
      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_18rem] lg:gap-16">
        {/* Laid out like the sign on the door */}
        <header style={{ backgroundColor: buildingColour(room.building) }} className="px-6 pt-5 pb-6 text-white sm:px-8">
          <p className="text-lg">{room.building}</p>
          <h1 className="mt-14 sm:mt-24 sm:text-6xl">{room.name}</h1>
        </header>
        <div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-lg">
            <dt className="text-muted">Seats</dt><dd>{people(room.capacity)}</dd>
            <dt className="text-muted">Booking</dt><dd><Availability available={room.available} /></dd>
          </dl>
          {room.description && <p className="mt-5">{room.description}</p>}
          {room.available ? (
            <Link href={`/dashboard?resourceId=${encodeURIComponent(room.id)}`} className="btn mt-6">Book this room</Link>
          ) : (
            <p className="mt-6">This room cannot be booked right now. <Link href="/resources" className="link">Find another room</Link></p>
          )}
        </div>
      </div>
    </>
  );
}
