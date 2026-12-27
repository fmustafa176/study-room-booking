import Link from "next/link";
import RoomSearch from "@/components/RoomSearch";
import { listResources } from "@/lib/api";
import { buildingColour, byBuilding } from "@/lib/buildings";

export const dynamic = "force-static"; // SSG: the building list is read once, at build time

async function loadBuildings() {
  try {
    const { data } = await listResources({ limit: 50 }, { correlationId: `build-${crypto.randomUUID()}` });
    return byBuilding(data);
  } catch {
    return []; // API down during the build: the page still works without the directory
  }
}

export default async function Home() {
  const buildings = await loadBuildings();
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
      <div>
        <h1>Book a study room on campus</h1>
        <p className="mt-5 max-w-lg text-lg">
          Look up a room, pick a time, and reserve it for yourself or your group. You need a student account to book.
        </p>
        <div className="mt-8"><RoomSearch /></div>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/resources" className="link">See all rooms</Link>
          <Link href="/dashboard" className="link">Go to my bookings</Link>
        </p>
        <h2 className="mt-14">Good to know</h2>
        <ul className="mt-3 max-w-lg list-disc space-y-2 pl-5">
          <li>A room can only be booked once for any time. If yours overlaps another booking, you will be asked to choose a different time.</li>
          <li>New bookings are pending until a member of staff confirms them.</li>
          <li>Each booking has an ID. Give it to staff if you need help with it.</li>
        </ul>
      </div>
      {buildings.length > 0 && (
        <nav aria-labelledby="buildings">
          <h2 id="buildings">Rooms by building</h2>
          <ul className="mt-3 grid gap-1">
            {buildings.map(([name, rooms]) => (
              <li key={name}>
                <Link
                  href={`/resources?${new URLSearchParams({ q: name })}`}
                  style={{ backgroundColor: buildingColour(name) }}
                  className="flex min-h-14 items-center justify-between gap-4 px-4 text-lg font-bold text-white hover:underline"
                >
                  {name}
                  <span className="font-normal whitespace-nowrap">{rooms.length} {rooms.length === 1 ? "room" : "rooms"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
