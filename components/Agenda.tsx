import { buildingColour } from "@/lib/buildings";
import { dayLabel, timeLabel } from "@/lib/dates";
import type { Booking, Resource } from "@/lib/types";

const DAY_MINUTES = 24 * 60;
const minutes = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** Bookings in date order, each drawn where it falls in the day. */
export default function Agenda({ bookings, roomOf }: { bookings: Booking[]; roomOf: (id: string) => Resource | undefined }) {
  const sorted = [...bookings].sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  const days = new Map<string, Booking[]>();
  for (const b of sorted) {
    const key = new Date(b.startTime).toDateString();
    days.set(key, [...(days.get(key) ?? []), b]);
  }

  return (
    <div role="group" aria-label="My bookings" className="grid gap-10">
      {[...days].map(([key, items]) => (
        <section key={key}>
          <h2 className="border-b-2 border-ink pb-2">{dayLabel(new Date(key))}</h2>
          <ul className="divide-y divide-line">
            {items.map((b) => <Row key={b.id} booking={b} room={roomOf(b.resourceId)} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Row({ booking, room }: { booking: Booking; room?: Resource }) {
  const start = new Date(booking.startTime);
  const end = new Date(booking.endTime);
  const from = minutes(start);
  const until = Math.min(DAY_MINUTES, from + (end.getTime() - start.getTime()) / 60_000);
  const saving = booking.status === "saving";

  return (
    <li className={`py-5 ${saving ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="text-lg font-bold">{booking.resourceName ?? room?.name ?? `Room ${booking.resourceId}`}</h3>
        <span className="font-bold capitalize">{saving ? "Saving…" : booking.status}</span>
      </div>
      <p className="tabular-nums">{timeLabel(start)} to {timeLabel(end)}</p>
      <div aria-hidden className="mt-3">
        <div className="relative h-4 bg-wash">
          {[6, 12, 18].map((h) => <span key={h} className="absolute inset-y-0 w-px bg-line" style={{ left: `${(h / 24) * 100}%` }} />)}
          <span
            className="absolute inset-y-0 min-w-1"
            style={{
              left: `${(from / DAY_MINUTES) * 100}%`,
              width: `${((until - from) / DAY_MINUTES) * 100}%`,
              backgroundColor: buildingColour(room?.building),
            }}
          />
        </div>
        <div className="relative mt-1 h-5 text-sm text-muted tabular-nums">
          {[6, 12, 18].map((h) => (
            <span key={h} className="absolute -translate-x-1/2" style={{ left: `${(h / 24) * 100}%` }}>{String(h).padStart(2, "0")}:00</span>
          ))}
        </div>
      </div>
      {!saving && <p className="mt-1 text-muted">Booking ID <span className="font-mono text-ink">{booking.id}</span></p>}
    </li>
  );
}
