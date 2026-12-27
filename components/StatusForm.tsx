"use client";

import { useMutation } from "@tanstack/react-query";
import { request } from "@/lib/client";
import { BOOKING_STATUSES, type Booking } from "@/lib/types";

export default function StatusForm() {
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      request<Booking>(`/api/staff/bookings/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
  });

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        update.mutate({ id: String(form.get("id")).trim(), status: String(form.get("status")) });
      }}
    >
      <h2>Update a booking</h2>
      <label>
        <span className="label">Booking ID</span>
        <input name="id" required autoComplete="off" aria-describedby="id-help" className="field font-mono" />
        <span id="id-help" className="mt-1.5 block text-muted">Shown to the student under My bookings.</span>
      </label>
      <label>
        <span className="label">New status</span>
        <select name="status" className="field capitalize">
          {BOOKING_STATUSES.slice(1).map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      {update.isError && <p role="alert" className="font-bold text-stop">{update.error.message}</p>}
      {update.isSuccess && <p role="status" className="font-bold">Booking {update.variables.id} is now {update.variables.status}.</p>}
      <button className="btn" disabled={update.isPending}>{update.isPending ? "Saving…" : "Update status"}</button>
    </form>
  );
}
