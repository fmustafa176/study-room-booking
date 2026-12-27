# Campus Study Rooms

CSC337 Lab Final. Faizan Mustafa, FA23-BCS-026, Variant 2 (study room / booking).

- Live site: https://study-room-booking-two.vercel.app
- Health check: https://study-room-booking-two.vercel.app/api/health

Next.js App Router, TypeScript, Tailwind CSS, TanStack Query, NextAuth, pino.

## Run locally

```bash
npm install
cp .env.example .env.local   # then set NEXTAUTH_SECRET
npm run api                  # terminal 1: stand-in booking API on port 4000
npm run dev                  # terminal 2: site on http://localhost:3000
```

Test users: `student1` / `pass1234` and `staff1` / `pass1234`.

## Test

```bash
npx playwright install chromium   # once
npm run build                     # the end-to-end test uses the production build
npm test                          # Jest, then Playwright
```

## Deploy

Two Vercel projects are made from this repository:

| Project | Folder | Environment variables |
| --- | --- | --- |
| Booking API (stands in for the midterm API) | `mock-api` | `API_TOKEN_SECRET`, plus `KV_REST_API_URL` and `KV_REST_API_TOKEN` from an Upstash Redis database |
| Website | repository root | `API_BASE_URL` (the API project's URL), `NEXTAUTH_SECRET` |

Without the Redis variables the API keeps bookings in memory, which is only suitable for local use.
A deployed midterm API with the same endpoints can be used instead of the first project.

## Evidence

- Rendering choices: [DECISIONS.md](DECISIONS.md)
- Test output: [evidence/tests.png](evidence/tests.png)
- Correlated logs: [evidence/logs.txt](evidence/logs.txt)
- Health check: `GET /api/health`
