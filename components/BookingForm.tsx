"use client";

import { useState } from "react";
import type { NewBooking, Resource } from "@/lib/types";

interface Props {
  rooms: Resource[];
  initialRoomId?: string;
  busy?: boolean;
  /** Error from the API, shown beside the form. */
  error?: { status: number; message: string } | null;
  onSubmit: (booking: NewBooking) => void;
}

export default function BookingForm({ rooms, initialRoomId = "", busy = false, error, onSubmit }: Props) {
  const [problem, setProblem] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const room = rooms.find((r) => String(r.id) === form.get("resourceId"));
    const start = new Date(String(form.get("startTime")));
    const end = new Date(String(form.get("endTime")));

    if (!room) return setProblem("Choose a study room.");
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return setProblem("Enter a start and an end time.");
    if (end <= start) return setProblem("End time must be after the start time.");
    setProblem("");
    onSubmit({
      resourceId: room.id,
      resourceName: room.name,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
    });
  }

  return (
    <form onSubmit={submit} noValidate className="panel grid gap-4">
      <h2 className="text-lg font-semibold">Book a room</h2>
      <label className="grid gap-1.5">
        <span className="font-medium">Study room</span>
        <select name="resourceId" defaultValue={initialRoomId} className="field">
          <option value="">Choose a room</option>
          {rooms.filter((r) => r.available).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5">
        <span className="font-medium">Start</span>
        <input name="startTime" type="datetime-local" className="field" />
      </label>
      <label className="grid gap-1.5">
        <span className="font-medium">End</span>
        <input name="endTime" type="datetime-local" className="field" />
      </label>
      {problem ? (
        <p role="alert" className="text-red-800">{problem}</p>
      ) : error && (
        <div role="alert" className="rounded-md border border-amber-400 bg-amber-50 p-3 text-amber-950">
          <p className="font-semibold">{error.status === 409 ? "Time slot already taken" : "Booking not saved"}</p>
          <p className="mt-0.5">{error.message}</p>
        </div>
      )}
      <button className="btn" disabled={busy}>{busy ? "Booking…" : "Book room"}</button>
    </form>
  );
}
