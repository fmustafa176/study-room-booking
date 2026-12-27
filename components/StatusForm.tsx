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
      className="panel grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        update.mutate({ id: String(form.get("id")).trim(), status: String(form.get("status")) });
      }}
    >
      <h2 className="text-lg font-semibold">Update a booking</h2>
      <label className="grid gap-1.5">
        <span className="font-medium">Booking ID</span>
        <input name="id" required className="field font-mono" />
      </label>
      <label className="grid gap-1.5">
        <span className="font-medium">New status</span>
        <select name="status" className="field capitalize">
          {BOOKING_STATUSES.slice(1).map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      {update.isError && <p role="alert" className="text-red-800">{update.error.message}</p>}
      {update.isSuccess && <p role="status" className="text-emerald-800">Booking {update.variables.id} is now {update.variables.status}.</p>}
      <button className="btn" disabled={update.isPending}>{update.isPending ? "Saving…" : "Update status"}</button>
    </form>
  );
}
