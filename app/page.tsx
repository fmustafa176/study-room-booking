import Link from "next/link";

export const dynamic = "force-static"; // SSG

const steps = [
  ["Find a room", "Search by room name or building and check the capacity."],
  ["Pick a time", "Choose a start and an end. Overlapping bookings are refused."],
  ["Track it", "Your dashboard shows each booking as staff confirm it."],
];

export default function Home() {
  return (
    <>
      <section className="rounded-lg bg-ink px-6 py-12 text-white sm:px-10 sm:py-16">
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Book a study room on campus
        </h1>
        <p className="mt-4 max-w-lg text-lg text-white/80">
          See the rooms in every block, reserve a time slot, and follow your bookings in one place.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/resources" className="inline-flex rounded-md bg-sun px-4 py-2.5 font-medium text-ink hover:bg-white">
            Browse study rooms
          </Link>
          <Link href="/dashboard" className="inline-flex rounded-md border border-white/40 px-4 py-2.5 font-medium hover:border-white">
            My bookings
          </Link>
        </div>
      </section>
      <section className="mt-10 grid gap-8 sm:grid-cols-3">
        {steps.map(([title, text]) => (
          <div key={title} className="border-t-2 border-brand pt-4">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1 text-muted">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
