# Campus Study Rooms

CSC337 Lab Final. Faizan Mustafa, FA23-BCS-026, Variant 2 (study room / booking).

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

`mock-api/server.mjs` stands in for the midterm API. It keeps data in memory, so it needs a host that runs a
long-lived Node process (start command `node mock-api/server.mjs`). A deployed midterm API with the same endpoints
can be used instead.

On Vercel, set `API_BASE_URL` and `NEXTAUTH_SECRET` under Settings > Environment Variables, then deploy.

## Evidence

- Rendering choices: [DECISIONS.md](DECISIONS.md)
- Test output: [evidence/tests.png](evidence/tests.png)
- Correlated logs: [evidence/logs.txt](evidence/logs.txt)
- Health check: `GET /api/health`
