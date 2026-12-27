// Stand-in for the midterm API. Follows the endpoint table in the exam paper.
// Used by server.mjs (local) and api/index.mjs (Vercel). No dependencies.
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { readBookings, updateBookings } from "./store.mjs";

const SECRET = process.env.API_TOKEN_SECRET ?? randomUUID();
const STATUSES = ["pending", "confirmed", "completed"];

const users = [
  { id: "u1", username: "student1", password: "pass1234", role: "student" },
  { id: "u2", username: "staff1", password: "pass1234", role: "staff" },
];

const rooms = [
  ["Library Room 101", "Central Library", 4, true],
  ["Library Room 102", "Central Library", 6, true],
  ["Library Room 201", "Central Library", 8, false],
  ["Quiet Pod A", "Central Library", 1, true],
  ["Quiet Pod B", "Central Library", 1, true],
  ["CS Discussion Room 1", "Computer Science Block", 6, true],
  ["CS Discussion Room 2", "Computer Science Block", 6, true],
  ["CS Project Room", "Computer Science Block", 10, true],
  ["Engineering Room E-12", "Engineering Block", 8, true],
  ["Engineering Room E-14", "Engineering Block", 8, false],
  ["Business Seminar Room", "Business Block", 16, true],
  ["Group Study Hall", "Student Centre", 20, true],
  ["Student Centre Room 3", "Student Centre", 5, true],
  ["Postgraduate Room", "Academic Block II", 12, true],
].map(([name, building, capacity, available], i) => ({
  id: String(i + 1), name, building, capacity, available,
  description: `Study room for up to ${capacity} ${capacity === 1 ? "person" : "people"} in the ${building}.`,
}));

const sign = (body) => createHmac("sha256", SECRET).update(body).digest("base64url");
const issueToken = (user) => {
  const body = Buffer.from(JSON.stringify({ sub: user.id, exp: Date.now() + 8 * 3600e3 })).toString("base64url");
  return `${body}.${sign(body)}`;
};
function userFrom(req) {
  const [body, mac] = (req.headers.authorization ?? "").replace(/^Bearer /, "").split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const claims = JSON.parse(Buffer.from(body, "base64url").toString());
  return claims.exp > Date.now() ? users.find((u) => u.id === claims.sub) : null;
}

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function requireRole(req, role) {
  const user = userFrom(req);
  if (!user) throw new HttpError(401, "Please log in.");
  if (user.role !== role) throw new HttpError(403, `Only ${role} accounts can do this.`);
  return user;
}
async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1e5) throw new HttpError(413, "Request body is too large.");
  }
  try { return JSON.parse(raw) ?? {}; } catch { throw new HttpError(400, "Request body must be valid JSON."); }
}

async function route(req, url) {
  const path = url.pathname.replace(/\/$/, "");
  const at = `${req.method} ${path}`;

  if (at === "POST /api/v1/auth/login") {
    const { username, password } = await readJson(req);
    const user = users.find((u) => u.username === username && u.password === password);
    if (!user) throw new HttpError(401, "Wrong username or password.");
    return [200, { accessToken: issueToken(user), user: { id: user.id, username: user.username, role: user.role } }];
  }

  if (at === "GET /api/v1/resources") {
    const int = (name, fallback) => Math.max(1, Number.parseInt(url.searchParams.get(name) ?? "", 10) || fallback);
    const page = int("page", 1);
    const limit = Math.min(100, int("limit", 10));
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const found = rooms.filter((r) => `${r.name} ${r.building}`.toLowerCase().includes(q));
    return [200, {
      data: found.slice((page - 1) * limit, page * limit),
      meta: { page, limit, total: found.length, totalPages: Math.ceil(found.length / limit) },
    }];
  }

  const roomId = /^GET \/api\/v1\/resources\/([^/]+)$/.exec(at)?.[1];
  if (roomId) {
    const room = rooms.find((r) => r.id === roomId);
    if (!room) throw new HttpError(404, "Study room not found.");
    return [200, room];
  }

  if (at === "POST /api/v1/bookings") {
    const user = requireRole(req, "student");
    const { resourceId, startTime, endTime } = await readJson(req);
    const room = rooms.find((r) => r.id === String(resourceId));
    const start = Date.parse(startTime);
    const end = Date.parse(endTime);
    if (!room) throw new HttpError(422, "Choose a valid study room.");
    if (Number.isNaN(start) || Number.isNaN(end)) throw new HttpError(422, "Start and end times are required.");
    if (end <= start) throw new HttpError(422, "End time must be after the start time.");
    if (start < Date.now()) throw new HttpError(422, "Start time must be in the future.");
    if (!room.available) throw new HttpError(422, `${room.name} is not open for booking.`);
    const booking = {
      id: randomUUID().slice(0, 8), resourceId: room.id, resourceName: room.name, userId: user.id,
      startTime: new Date(start).toISOString(), endTime: new Date(end).toISOString(),
      status: "pending", createdAt: new Date().toISOString(),
    };
    await updateBookings((bookings) => {
      const clash = bookings.some((b) =>
        b.resourceId === room.id && b.status !== "completed" &&
        start < Date.parse(b.endTime) && end > Date.parse(b.startTime));
      if (clash) throw new HttpError(409, `This time slot overlaps an existing booking for ${room.name}. Choose another time.`);
      bookings.push(booking);
    });
    return [201, booking];
  }

  if (at === "GET /api/v1/bookings/mine") {
    const user = requireRole(req, "student");
    const bookings = await readBookings();
    return [200, { data: bookings.filter((b) => b.userId === user.id).reverse() }];
  }

  const bookingId = /^PATCH \/api\/v1\/bookings\/([^/]+)\/status$/.exec(at)?.[1];
  if (bookingId) {
    requireRole(req, "staff");
    const { status } = await readJson(req);
    if (!STATUSES.includes(status)) throw new HttpError(422, `Status must be one of: ${STATUSES.join(", ")}.`);
    const updated = await updateBookings((bookings) => {
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking) throw new HttpError(404, "Booking not found.");
      if (STATUSES.indexOf(status) <= STATUSES.indexOf(booking.status)) {
        throw new HttpError(409, `A ${booking.status} booking cannot be changed to ${status}.`);
      }
      booking.status = status;
      return booking;
    });
    return [200, updated];
  }

  throw new HttpError(404, "Not found.");
}

export default async function handler(req, res) {
  let status, body;
  try {
    [status, body] = await route(req, new URL(req.url, "http://localhost"));
  } catch (err) {
    status = err instanceof HttpError ? err.status : 500;
    if (status === 500) console.error(err);
    body = { error: { status, message: status === 500 ? "Something went wrong." : err.message } };
  }
  res.writeHead(status, {
    "content-type": "application/json",
    ...(req.headers["x-correlation-id"] && { "x-correlation-id": req.headers["x-correlation-id"] }),
  });
  res.end(JSON.stringify(body));
}
