import type { Metadata } from "next";
import { Suspense } from "react";
import BookingsDashboard from "@/components/BookingsDashboard";

export const metadata: Metadata = { title: "My bookings" };

export default function DashboardPage() {
  return (
    <>
      <h1>My bookings</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}><BookingsDashboard /></Suspense>
    </>
  );
}
