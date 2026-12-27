export default function Availability({ available }: { available: boolean }) {
  return <span className={available ? "font-bold" : "text-muted"}>{available ? "Available" : "Unavailable"}</span>;
}
