import Link from "next/link";
import type { Resource } from "@/lib/types";
import Availability from "./Availability";

export const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/** One line of the room directory. */
export default function ResourceCard({ resource }: { resource: Resource }) {
  const id = encodeURIComponent(resource.id);
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 py-2 sm:gap-x-6 sm:grid-cols-[1fr_7rem_7rem_5rem]">
      <h3 className="col-span-2 sm:col-span-1"><Link href={`/resources/${id}`} className="link inline-block py-2 text-lg">{resource.name}</Link></h3>
      <span className="row-start-2 text-muted sm:row-start-auto">{people(resource.capacity)}</span>
      <span className="row-start-2 sm:row-start-auto"><Availability available={resource.available} /></span>
      {resource.available && (
        <Link
          href={`/dashboard?resourceId=${id}`}
          aria-label={`Book ${resource.name}`}
          className="btn-plain col-start-3 row-span-2 row-start-1 sm:col-start-auto sm:row-span-1 sm:row-start-auto"
        >
          Book
        </Link>
      )}
    </div>
  );
}
