// Bookings live in Redis (Upstash REST API) when it is configured, otherwise in memory.
const URL = process.env.KV_REST_API_URL;
const TOKEN = process.env.KV_REST_API_TOKEN;
const KEY = "bookings";

// Saves only if nobody changed the value since it was read, so two people cannot take the same slot.
const SAVE_IF_UNCHANGED = `
if (redis.call("GET", KEYS[1]) or "") == ARGV[1] then
  redis.call("SET", KEYS[1], ARGV[2])
  return 1
end
return 0`;

let memory = "";

async function redis(...command) {
  const res = await fetch(URL, {
    method: "POST",
    headers: { authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(command),
  });
  const { result, error } = await res.json();
  if (error) throw new Error(`Redis: ${error}`);
  return result;
}

const load = async () => (URL ? ((await redis("GET", KEY)) ?? "") : memory);

async function save(before, after) {
  if (URL) return (await redis("EVAL", SAVE_IF_UNCHANGED, "1", KEY, before, after)) === 1;
  if (memory !== before) return false;
  memory = after;
  return true;
}

const parse = (raw) => (raw ? JSON.parse(raw) : []);

export const readBookings = async () => parse(await load());

/** Runs `change` on the latest bookings and saves them. Retries if another request saved first. */
export async function updateBookings(change) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const before = await load();
    const bookings = parse(before);
    const result = change(bookings);
    if (await save(before, JSON.stringify(bookings))) return result;
  }
  throw new Error("Bookings are too busy to update");
}
