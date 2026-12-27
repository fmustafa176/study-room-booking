import Link from "next/link";

export default function RoomNotFound() {
  return (
    <div className="max-w-xl">
      <h1>Study room not found</h1>
      <p className="mt-4 text-lg">No room has this ID. It may have been removed, or the link may be wrong.</p>
      <Link href="/resources" className="btn mt-6">See all study rooms</Link>
    </div>
  );
}
