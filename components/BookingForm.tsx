"use client";

import { useState } from "react";
import { dateValue, dayLabel, hasPassed, nextHalfHour, timeLabel, timeValue } from "@/lib/dates";
import type { NewBooking, Resource } from "@/lib/types";

interface Props {
  rooms: Resource[];
  initialRoomId?: string;
  busy?: boolean;
  /** Error from the API, shown beside the form. */
  error?: { status: number; message: string } | null;
  /** Name of the room that was just booked. */
  booked?: string;
  onSubmit: (booking: NewBooking) => void;
}

type Field = "resourceId" | "date" | "time";
const LENGTHS = [[30, "30 min"], [60, "1 hour"], [120, "2 hours"], [180, "3 hours"]] as const;

export default function BookingForm({ rooms, initialRoomId = "", busy = false, error, booked, onSubmit }: Props) {
  const [soonest] = useState(() => nextHalfHour());
  const [date, setDate] = useState(() => dateValue(soonest));
  const [time, setTime] = useState(() => timeValue(soonest));
  const [length, setLength] = useState(60);
  const [problem, setProblem] = useState<{ field: Field; message: string } | null>(null);

  const start = new Date(`${date}T${time}`);
  const end = new Date(start.getTime() + length * 60_000);
  const hasTime = !Number.isNaN(start.getTime());

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const room = rooms.find((r) => String(r.id) === new FormData(form).get("resourceId"));
    const reject = (field: Field, message: string) => {
      setProblem({ field, message });
      (form.elements.namedItem(field) as HTMLElement | null)?.focus();
    };

    if (!room) return reject("resourceId", "Choose a study room.");
    if (!date) return reject("date", "Choose a date.");
    if (!time) return reject("time", "Choose a start time.");
    if (hasPassed(start)) return reject("time", "This time has already passed. Choose a later one.");
    setProblem(null);
    onSubmit({
      resourceId: room.id,
      resourceName: room.name,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
    });
  }

  const check = (field: Field) =>
    problem?.field === field ? { "aria-invalid": true, "aria-describedby": "booking-problem" } : {};
  const message = (field: Field) =>
    problem?.field === field && <p id="booking-problem" role="alert" className="problem">{problem.message}</p>;

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <h2>Book a room</h2>
      <div>
        <label htmlFor="resourceId" className="label">Study room</label>
        <select id="resourceId" name="resourceId" defaultValue={initialRoomId} className="field" {...check("resourceId")}>
          <option value="">Choose a room</option>
          {rooms.filter((r) => r.available).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        {message("resourceId")}
      </div>
      <div>
        <label htmlFor="date" className="label">Date</label>
        <input id="date" name="date" type="date" min={dateValue(soonest)} value={date} onChange={(e) => setDate(e.target.value)} className="field" {...check("date")} />
        {message("date")}
      </div>
      <div>
        <label htmlFor="time" className="label">Start time</label>
        <input id="time" name="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="field" {...check("time")} />
        {message("time")}
      </div>
      <fieldset>
        <legend className="label">How long</legend>
        <div className="grid grid-cols-4 border border-muted">
          {LENGTHS.map(([value, label]) => (
            <label key={value} className="flex min-h-11 cursor-pointer items-center justify-center border-l border-muted text-center text-sm first:border-l-0 has-checked:bg-ink has-checked:font-bold has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#0b57d0]">
              <input type="radio" name="length" value={value} checked={length === value} onChange={() => setLength(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {hasTime && <p>{dayLabel(start)}, <strong className="whitespace-nowrap">{timeLabel(start)} to {timeLabel(end)}</strong></p>}
      {error && !problem && (
        <div role="alert" className="border-2 border-stop px-4 py-3">
          <p className="font-bold text-stop">{error.status === 409 ? "That time is taken" : "Your booking was not saved"}</p>
          <p className="mt-1">{error.message}</p>
        </div>
      )}
      {booked && !problem && <p role="status" className="bg-sign px-4 py-3 font-bold">{booked} is reserved for you. Staff still need to confirm it.</p>}
      <button className="btn" disabled={busy}>{busy ? "Booking…" : "Book room"}</button>
    </form>
  );
}
