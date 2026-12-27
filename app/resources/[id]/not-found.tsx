import Link from "next/link";

export default function RoomNotFound() {
  return (
    <div className="panel max-w-xl">
      <p className="font-mono text-muted">404</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Study room not found</h1>
      <p className="mt-3 text-muted">No room has this ID. It may have been removed, or the link may be wrong.</p>
      <Link href="/resources" className="btn mt-6">See all study rooms</Link>
    </div>
  );
}
