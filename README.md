# Luchtkussen reserveren — demo for SBG Verhuur

A working reservation system for the inflatables (luchtkussens) of Sportief Besteed Groep, built as a job-application case.
Customers see **which castles are free before they commit**, request a reservation, and get a real confirmation email.
Employees get a planning screen that replaces the Excel sheet.

**Live demo:** <https://sbg-luchtkussens.vercel.app>
**Employee screens:** [`/beheer`](https://sbg-luchtkussens.vercel.app/beheer) (demo password: see the submission PDF)

> This is a demo, not SBG's official webshop. The catalogue (22 inflatables, prices, specs) is taken from
> [sbgverhuur.nl](https://www.sbgverhuur.nl), and photos are linked from there. Requests made here don't reach SBG.

## What it does

**For customers**
1. **Pick a date and times:** within opening hours (08:00–22:00), at least 2 hours, in 30-minute steps. All castles show at once, marked as free or taken.
2. **Filter:** by type, age, number of children, and **"how much space do you have?"** (length × width vs. the space each castle needs).
3. **Taken? See an alternative:** a free time on the same day, offered as a button.
4. **Click a card for details:** the full description, all specs, setup options with prices, excl./incl. VAT.
5. **Request it:**
   - contact details and event address
   - setup option (SBG / together / yourself), generator, delivery
   - a live price summary
   - a check for the 40 km delivery radius
6. **Confirmation:** on screen and by email, with an `.ics` calendar file and a private **manage link**.
7. **Self-service via the manage link:** cancel, or move once, up to 3 days before the event. Closer to the date, it becomes a request to SBG.

**For employees (`/beheer`)**
- **Planning:** day or week timeline per castle, including the setup/teardown buffer.
- **Requests:** a list with filters and search, plus **Bevestigen** and **Annuleren**. Both send the customer an email.
- **Map:** where the castles are on a given day, with the depot and the delivery radius (OpenStreetMap + PDOK geocoding).

## How it is built

| Layer | Choice | Why |
|---|---|---|
| App | **Next.js 16** (App Router, Server Components, Server Actions), TypeScript | Frontend and backend in one typed codebase; no separate API to keep in sync. |
| UI | Tailwind CSS 4, shadcn/ui (Radix) | Accessible components, consistent look, quick to build on. |
| Database | **Postgres on Neon**, Drizzle ORM + SQL migrations | Relational data with real constraints; serverless driver and connection pooling for Vercel. |
| Validation | Zod | One schema shared by the form (client) and the Server Action (server). |
| Email | Resend + React Email, hand-written `.ics` | Emails are components like the rest of the UI; sent from a verified EU domain. |
| Maps | Leaflet + OpenStreetMap, PDOK Locatieserver | Free, no API keys; PDOK is the Dutch government's address service. |
| Hosting | Vercel (functions in Frankfurt, next to the database) | Deploy on every push, a preview URL per branch. |

### Choices worth knowing

- **The database refuses double bookings.** A Postgres exclusion constraint (`btree_gist`) blocks two active reservations of the same castle with overlapping time, *including* the setup buffer. This holds even when two customers click at the same moment. The app catches the error and offers an alternative. ([migration](drizzle/0001_no_double_booking.sql))
- **All rules in one file:** opening hours, minimum duration, buffer, cancel/move cutoff, limits, VAT and prices of extras live in [`src/config/business-rules.ts`](src/config/business-rules.ts). Changing a rule changes the form, the server checks, the manage page and the emails together.
- **Times are Dutch wall-clock time** (`"2026-12-26 13:00"`), not UTC. A party "from 13:00 to 17:00" is a local fact, and this avoids daylight-saving bugs.
- **The manage link is the customer's key:** a random token in the email. Only its SHA-256 hash is stored, and it's compared in constant time.
- **References are random** (`SBG-K7Q2M9`, no 0/O/1/I): easy to read over the phone, and they reveal nothing about booking volume.
- **Emails never break a booking.** Sending happens after the response and never throws; a mail problem is logged and leaves the reservation intact. Addresses on reserved test domains (`@example.com`) are skipped.
- **Statuses:** `requested` → `confirmed` → (`cancelled`). SBG keeps the final say, as it does today, but the data is now structured.
- **Text in one place:** all Dutch customer-facing text is in [`src/i18n/nl.ts`](src/i18n/nl.ts) (emails: `src/lib/email/messages.nl.ts`), so translating means adding a file.

The full reasoning — data model, rules, what was deliberately left out — is in **[docs/decisions.md](docs/decisions.md)**.

### Project structure

```
src/
  app/                  routes (pages + server actions)
    page.tsx              /                          pick a slot → available castles
    reserveren/[slug]/    /reserveren/<castle>       reservation form → confirmation
    reservering/          /reservering/<ref>?token=  customer's manage page (cancel / move)
    beheer/               /beheer                    employee screens (planning, requests, map)
  components/           UI: booking flow, castle cards/detail, form, shadcn/ui primitives
  server/               everything that touches the database (availability, reservations, manage, admin)
  lib/                  pure logic: availability rules (+ tests), pricing, time, codes, email sending
  emails/               React Email templates
  config/               business rules
  i18n/                 Dutch UI text
  db/                   Drizzle schema, client, seed (22 real castles + sample bookings)
drizzle/                SQL migrations
docs/                   decisions, email setup, admin
```

## Run it locally

Requirements: Node.js 20.9+ and a Postgres database (a free [Neon](https://neon.tech) project works).

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run db:migrate           # create tables + the double-booking constraint
npm run db:seed              # 22 castles + sample reservations from the coming Saturday
npm run dev                  # http://localhost:3000
```

| Variable | Needed for | Notes |
|---|---|---|
| `DATABASE_URL` | everything | Pooled Postgres connection, used by the app. |
| `DATABASE_URL_UNPOOLED` | migrations | Direct connection; falls back to `DATABASE_URL`. |
| `RESEND_API_KEY` | real email | Without it, emails are printed to the server log, manage link included. |
| `EMAIL_FROM`, `EMAIL_REPLY_TO` | email (optional) | Sender and reply-to; see [docs/email-setup.md](docs/email-setup.md). |
| `ADMIN_PASSWORD`, `ADMIN_SECRET` | `/beheer` | Shared demo password and cookie-signing key; see [docs/admin.md](docs/admin.md). |
| `NEXT_PUBLIC_SITE_URL` | links in emails (optional) | On Vercel the production/preview URL is detected automatically. |

On Vercel: link the project and run `npx vercel env pull .env.local` to get the same variables.

### Useful scripts

| Command | What |
|---|---|
| `npm test` | Unit tests for the availability rules (overlap, buffer, alternatives). |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint. |
| `npm run db:seed` | Reset the demo data. Safe to repeat: only the `@example.com` sample bookings are replaced. |
| `npm run db:studio` | Browse the database. |
| `npm run email:dev` | Preview the email templates at <http://localhost:3001>. |
| `npm run email:test -- you@yourdomain.nl confirmed,cancelled` | Send sample emails (kinds: confirmation, confirmed, moved, cancelled; default all). |

## Demo values

Two rules are set looser than a real policy would be, so reviewers can try everything right away:

- **Self-service cutoff:** cancel/move up to **3 days** before the event (7 would be more realistic).
- **Open reservations per email address:** **5**.

Both live in [`src/config/business-rules.ts`](src/config/business-rules.ts).

## Known limits and next steps

- **Payment:** none in the demo. A next step is a deposit via Mollie (iDEAL), with refunds through the same cutoff rules.
- **Abuse protection:** only the per-email limit. A rate limit per IP on the booking endpoint is still to do.
- **Tests:** unit tests cover the availability logic; end-to-end tests of the full flow (e.g. Playwright) are next.
- **Admin access:** one shared password, no individual accounts or audit log.
- **Photos** are linked from sbgverhuur.nl; a real version would host its own images.
- **Delivery radius** is a straight-line distance; a route-based distance would be more accurate.
