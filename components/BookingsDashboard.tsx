"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { request, RequestError } from "@/lib/client";
import type { Booking, NewBooking, Page, Resource } from "@/lib/types";
import BookingForm from "./BookingForm";

const BOOKINGS = ["bookings", "mine"];

const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

function when({ startTime, endTime }: Booking) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const sameDay = start.toDateString() === end.toDateString();
  return `${day.format(start)}, ${time.format(start)} to ${sameDay ? "" : `${day.format(end)}, `}${time.format(end)}`;
}

export default function BookingsDashboard() {
  const { data: session, status } = useSession();
  if (status === "loading") return <p className="mt-6 text-muted">Loading…</p>;
  if (session?.user.role === "staff") {
    return (
      <p className="panel mt-6">
        Staff accounts do not make bookings. <Link href="/staff" className="link">Go to the staff page</Link>
      </p>
    );
  }
  return <StudentBookings />;
}

export function StudentBookings() {
  const queryClient = useQueryClient();
  const roomId = useSearchParams().get("resourceId") ?? "";

  const rooms = useQuery({
    queryKey: ["resources", "options"],
    queryFn: () => request<Page<Resource>>("/api/resources"),
  });
  const bookings = useQuery({
    queryKey: BOOKINGS,
    queryFn: async () => {
      const body = await request<{ data: Booking[] } | Booking[]>("/api/bookings");
      return Array.isArray(body) ? body : body.data;
    },
  });

  const create = useMutation({
    mutationFn: ({ resourceId, startTime, endTime }: NewBooking) =>
      request<Booking>("/api/bookings", { method: "POST", body: JSON.stringify({ resourceId, startTime, endTime }) }),
    // Optimistic update: show the booking now, keep the old list for rollback.
    onMutate: async (booking) => {
      await queryClient.cancelQueries({ queryKey: BOOKINGS });
      const previous = queryClient.getQueryData<Booking[]>(BOOKINGS);
      const optimistic: Booking = { ...booking, id: `saving-${Date.now()}`, status: "saving" };
      queryClient.setQueryData<Booking[]>(BOOKINGS, (old = []) => [optimistic, ...old]);
      return { previous };
    },
    onError: (_error, _booking, context) => queryClient.setQueryData(BOOKINGS, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: BOOKINGS }),
  });

  const roomName = (b: Booking) =>
    b.resourceName ?? rooms.data?.data.find((r) => String(r.id) === String(b.resourceId))?.name ?? `Room ${b.resourceId}`;

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[20rem_1fr]">
      {rooms.isPending ? (
        <p className="panel text-muted">Loading rooms…</p>
      ) : rooms.isError ? (
        <LoadError message={rooms.error.message} retry={rooms.refetch} />
      ) : (
        <BookingForm
          rooms={rooms.data.data}
          initialRoomId={roomId}
          busy={create.isPending}
          error={create.error && {
            status: create.error instanceof RequestError ? create.error.status : 0,
            message: create.error.message,
          }}
          onSubmit={(booking) => create.mutate(booking)}
        />
      )}

      {bookings.isPending ? (
        <p className="panel text-muted" role="status">Loading your bookings…</p>
      ) : bookings.isError ? (
        <LoadError message={bookings.error.message} retry={bookings.refetch} />
      ) : bookings.data.length === 0 ? (
        <p className="panel text-muted">You have no bookings yet. Use the form to make your first one.</p>
      ) : (
        <ul aria-label="My bookings" className="grid gap-3">
          {bookings.data.map((b) => (
            <li key={b.id} className={`panel flex flex-wrap items-start justify-between gap-3 ${b.status === "saving" ? "opacity-60" : ""}`}>
              <div>
                <h2 className="font-semibold">{roomName(b)}</h2>
                <p className="mt-1">{when(b)}</p>
                {b.status !== "saving" && <p className="mt-1 text-sm text-muted">Booking ID <span className="font-mono">{b.id}</span></p>}
              </div>
              <span className="rounded bg-stone-200 px-2 py-0.5 text-sm font-medium text-stone-800 capitalize">{b.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="panel" role="alert">
      <p>{message}</p>
      <button className="btn-plain mt-4" onClick={() => retry()}>Try again</button>
    </div>
  );
}
