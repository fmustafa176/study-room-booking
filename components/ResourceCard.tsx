import Link from "next/link";
import type { Resource } from "@/lib/types";
import Availability from "./Availability";

export default function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <Link
      href={`/resources/${encodeURIComponent(resource.id)}`}
      className="flex h-full flex-col rounded-lg border border-line bg-white p-5 transition-colors hover:border-brand"
    >
      <h2 className="font-semibold">{resource.name}</h2>
      <p className="mt-1 text-muted">{resource.building}</p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-5">
        <span className="text-sm text-muted">Capacity {resource.capacity}</span>
        <Availability available={resource.available} />
      </div>
    </Link>
  );
}
