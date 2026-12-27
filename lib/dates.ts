const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export const dayLabel = (d: Date) => day.format(d);
export const timeLabel = (d: Date) => time.format(d);

const pad = (n: number) => String(n).padStart(2, "0");
/** Local date and time in the format that date and time inputs use. */
export const dateValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const timeValue = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** The next time on the hour or half hour. */
export function nextHalfHour(now = new Date()): Date {
  const step = 30 * 60_000;
  return new Date(Math.floor(now.getTime() / step) * step + step);
}

export const hasPassed = (d: Date) => d.getTime() < Date.now();
