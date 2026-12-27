# Rendering decisions

Variant 2: study room (A), booking (B). A booking that overlaps another one returns 409.
The registration number ends in 6, and 6 mod 4 = 2.

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | SSG (`dynamic = "force-static"`) | The page is the same for everyone. Its text and building list rarely change, so it is built once per deployment and served from the CDN. |
| `/resources` | SSR, not cached (`dynamic = "force-dynamic"`, `cache: "no-store"`) | The result depends on `q` and `page` in the URL. There are too many combinations to prebuild, and availability should be current. |
| `/resources/[id]` | ISR (`revalidate = 60`) | Room details rarely change but are read often. Pages are prebuilt and refreshed at most once a minute. A slightly old page is safe because the API makes the final check when a booking is made. |
| `/dashboard` | Client Component with TanStack Query, in a static shell | The list is private to one user and changes as they book. Optimistic updates and rollback need state in the browser. |
| `/staff` | SSR (`dynamic = "force-dynamic"`) | The server checks the role in the session on every request before sending staff data, so it must never be cached. |
| `/login` | SSG shell with a Client Component form | The page is the same for everyone; only the form needs browser state. |
| `/forbidden` | SSG | Fixed message with no data. |

## Interface

The design follows campus wayfinding signs, because the site is about finding rooms.

- Each building has one colour, used in the directory, on the room page and on the booking timeline. The name is always shown too, so nothing depends on colour alone.
- Rooms are listed by building in rows, so names, sizes and availability can be compared down the page.
- The booking form asks for a start and a length instead of two dates, so an end before the start is impossible. It starts at the next half hour and shows the resulting time before submitting.
- Validation messages appear under the field and move focus to it. What was typed is kept after an error.

## Other choices

- **Server Components are the default.** Client Components are the providers, navigation bar, error page and the forms and lists that need state.
- **The navigation bar reads the session in the browser.** Reading it in the root layout would make every page dynamic and remove SSG and ISR.
- **The browser never receives the API access token.** It stays in NextAuth's encrypted, HTTP-only cookie. The browser calls this app's route handlers, which add the token.
- **`proxy.ts` is the middleware.** Next.js 16 renamed `middleware.ts` to `proxy.ts`; the job is the same.
- **The staff role is checked twice**: in `proxy.ts`, and again in `app/staff/page.tsx` and the staff route handler (`lib/route.ts`).
- **`cacheComponents` is off** because it does not support the `revalidate` route setting used for ISR.
