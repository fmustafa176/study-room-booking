"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { request, RequestError } from "@/lib/client";
import type { Booking, NewBooking, Page, Resource } from "@/lib/types";
import Agenda from "./Agenda";
import BookingForm from "./BookingForm";

const BOOKINGS = ["bookings", "mine"];

export default function BookingsDashboard() {
  const { data: session, status } = useSession();
  if (status === "loading") return <p className="mt-8">Loading…</p>;
  if (session?.user.role === "staff") {
    return (
      <p className="mt-6 text-lg">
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

  const roomOf = (id: string) => rooms.data?.data.find((r) => String(r.id) === String(id));

  return (
    <div className="mt-10 grid items-start gap-14 lg:grid-cols-[18rem_1fr]">
      {rooms.isPending ? (
        <p>Loading rooms…</p>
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
          booked={create.isSuccess ? create.variables.resourceName : undefined}
          onSubmit={(booking) => create.mutate(booking)}
        />
      )}

      {bookings.isPending ? (
        <p role="status">Loading your bookings…</p>
      ) : bookings.isError ? (
        <LoadError message={bookings.error.message} retry={bookings.refetch} />
      ) : bookings.data.length === 0 ? (
        <p className="text-lg">You have no bookings yet. Choose a room and a time to make your first one.</p>
      ) : (
        <Agenda bookings={bookings.data} roomOf={roomOf} />
      )}
    </div>
  );
}

function LoadError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert">
      <p>{message}</p>
      <button className="btn-plain mt-4" onClick={() => retry()}>Try again</button>
    </div>
  );
}
