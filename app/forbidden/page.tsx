import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Staff only" };

export default function ForbiddenPage() {
  return (
    <div className="panel max-w-xl">
      <h1 className="text-3xl font-semibold tracking-tight">Staff only</h1>
      <p className="mt-3 text-muted">Your account does not have the staff role, so you cannot open that page.</p>
      <Link href="/dashboard" className="btn mt-6">Go to my bookings</Link>
    </div>
  );
}
