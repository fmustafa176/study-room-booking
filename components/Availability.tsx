export default function Availability({ available }: { available: boolean }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-sm font-medium whitespace-nowrap ${available ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>
      {available ? "Available" : "Unavailable"}
    </span>
  );
}
