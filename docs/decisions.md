# Decisions — SBG luchtkussen-reserveringen (demo)

Shared brief for every workstream/session. If you change something here, say so in your session report.

## Goal

Working demo in which a customer:

1. picks a date and sees which luchtkussens are available;
2. requests a reservation (date, start/end time, castle, contact details);
3. receives a confirmation (screen + real email) with castle, date and times.

Graded on: completeness, code quality / maintainability / scalability, usability and professional look, creativity, documentation.
Deliverables: live demo link, GitHub repo, one-A4 PDF (approach, tech, choices, future ideas).

## Scope

- **In:** availability, reservation request, confirmation email, manage link (cancel / move within rules).
- **Out (future ideas in PDF):** payment (e.g. Mollie: deposits, refunds via API), admin dashboard beyond the minimum, accounts/login.
## Language

- **Code** (identifiers, DB columns, enum values, commits): always English.
- **Comments and repo docs**: English while building; can be translated to Dutch later if SBG prefers.
- **UI and emails**: Dutch, but every customer-facing string lives in one messages file (e.g. `src/i18n/nl.ts`), never hard-coded in components. Adding English or switching language later is then a new file, not a hunt through the code.
- **One-A4 PDF**: Dutch, matching the assignment.

## Stack

| Layer | Choice |
|---|---|
| App | Next.js (App Router, `src/`), TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Database | Postgres on Neon, Drizzle ORM + migrations |
| Validation | Zod schemas shared by form and server |
| Email | Resend + React Email templates |
| Hosting | Vercel (preview deployment per branch) |
| Domain | `stiptov.nl` — site on a subdomain (e.g. `luchtkussens.stiptov.nl`), mail from `reserveringen@mail.stiptov.nl`, sender name "Luchtkussen reserveren (demo)" |

Note: this Next.js version has breaking changes vs. older docs — read `node_modules/next/dist/docs/` before writing framework code (see `AGENTS.md`).

## Data model

**castles** — seeded from SBG's real webshop catalogue (see "Catalogue" below)
`id`, `slug`, `name`, `category` (`bounce`, `slide`, `obstacle_course`, `game`, `sports`), `interactive` (IPS game), `description`,
`length_m`, `width_m`, `height_m` (nullable), `space_length_m`, `space_width_m` (free space needed), `min_passage_m`,
`max_users` (at the same time), `min_age`, `blower`, `power_requirement` (all 220V – 16A),
`price_per_day_cents` (excl. VAT), `setup_full_cents` / `setup_assisted_cents` / `setup_self_cents` (op- en afbouw options),
`buffer_minutes` (setup/teardown time between bookings — our assumption, not from SBG), `image_url`, `source_url`, `active`, timestamps.

**reservation extras** (on top of the fields below): `setup_option` (`full` | `assisted` | `self`), `needs_generator` (no power at the location → aggregaat add-on, €80 excl. VAT), `delivery` (delivery and pickup vs. collect yourself).

**reservations**
`id`, `reference` (random, e.g. `SBG-K7Q2M9` — readable over the phone, reveals nothing about volume), `castle_id`,
`starts_at`, `ends_at` (Dutch wall-clock time), `blocked_until` (= ends_at + castle buffer; used by the overlap constraint),
`customer_name`, `email`, `phone`, `event_address` (street, postcode, city — the castle must be delivered),
`notes`, `status`, `change_count`, `manage_token_hash`, `created_at`, `updated_at`, `cancelled_at`.

**No double bookings:** a Postgres exclusion constraint (`btree_gist`) on `castle_id` + time range *including buffer*, applied only where `status <> 'cancelled'`. The database is the final guard, even with simultaneous requests.

## Statuses

`requested` → `confirmed` → (`cancelled`)
UI labels (Dutch): aangevraagd, bevestigd, geannuleerd.
Future: `paid` (betaald) between `confirmed` and the event.
SBG confirms requests (minimal admin action or seeded/automatic for the demo — to decide).

## Business rules (single config file, e.g. `src/config/business-rules.ts`)

- Opening hours: 08:00–22:00; minimum duration: 2 hours; time steps: 30 min.
- Buffer between bookings: per castle (`buffer_minutes`).
- Self-service **cancel**: free until 3 days before the event (demo value, so testers can try it on the coming Saturday; 7 is more realistic); later → "request cancellation" (handled by a person).
- Self-service **move**: max 1×, only to an available slot, same 3-day cutoff.
- Abuse limits: max open (requested/confirmed, future) reservations per email address — 5 in the demo (`maxOpenReservationsPerEmail`). A rate limit per IP on the reservation endpoint is **not built yet** (future work).
- Refunds: manual for now (no payment in demo).

## Manage link

The confirmation email contains `/reservering/<reference>?token=…`. Only the token's hash is stored. The page shows the reservation and the allowed actions under the rules above.

## Catalogue

Source: sbgverhuur.nl webshop (read 2026-12-20). 22 inflatables seeded in `src/db/seed/castles.ts`; Skydancer and Peuterhoek left out (not play inflatables, no specs).
Photos are linked from sbgverhuur.nl, not copied into the repo. Prices are per day, excl. VAT (21%), as on their site.
Their shop already has a date picker and iDEAL checkout, but no availability check: SBG contacts the customer "within 1 working day" afterwards. **Showing availability before the customer commits is the core value of this demo.**

Other facts from their site worth using:
- Delivery radius: max 40 km from Dijkgraafstraat 4, 2288 JA Rijswijk; further away → quote request or collect yourself.
- One-day rental in the shop; multi-day / weekend → quote request (offerte).
- Extras: aggregaat €80, sportleider €73,50 (excl. VAT).
- Every castle needs ≥ 2 m passage to reach the spot.

## Creativity ideas (pick during UI work)

- Show alternatives when a castle/slot is taken (other castle, nearby time).
- **Space filter:** "How much room do you have?" (length × width) → only castles whose free-space requirement fits, plus a reminder about the 2 m passage.
- **Postcode check:** warn early when the event address is outside the 40 km delivery radius.
- **Power check:** "Is there a 220V outlet nearby?" → if not, offer the aggregaat.
- Filter by age group / number of children / category.
- Price summary in the form: day price + setup option + extras, excl. and incl. VAT.
- `.ics` calendar attachment in the confirmation email.
- Availability indicator in the date picker.

## Workstreams

1. **Foundation** (main session): repo, stack, schema, seed data, deploy pipeline. ✅ done — Neon live, migrations + seed applied, overlap guard tested.
2. **UI** — owns `src/app/` (except `src/app/reservering/`), `src/components/`, `src/i18n/`, `src/lib/availability.ts`, `src/server/reservations.ts`: availability → form → creating the reservation → confirmation screen; polish and creativity features.
3. **Email & self-service** — owns `src/lib/email/`, `src/emails/`, `src/app/reservering/` (manage page), `src/server/manage.ts`: Resend + React Email, `.ics`, manage link, cancel/move under the business rules.
4. **Docs**: README + one-A4 PDF (includes the multi-session AI workflow as part of the approach).

Shared, change only with a note here: `src/db/schema.ts` (+ migrations), `src/config/business-rules.ts`, `src/lib/local-time.ts`, `src/lib/reservation-codes.ts`, `docs/decisions.md`.

**Contract UI ↔ Email:** after storing a reservation, the UI calls `sendReservationConfirmation({ reservation, castle, manageToken })` from `@/lib/email`. It must never throw. `buildManageUrl()` and `siteUrl()` live there too.

**Working in a session:** each runs in its own git worktree/branch → its own Vercel preview URL. Copy `.env.local` from the main folder (`C:\VSCode Projects\SBG\.env.local`) and run `npm install`. All sessions share the one Neon database; only the seed script resets demo data. Read `node_modules/next/dist/docs/` before writing Next.js code (this version has breaking changes).

## UI workstream notes (reservation flow)

- **Routes:** `/` (pick slot → availability + filters), `/reserveren/<slug>?datum=YYYY-MM-DD&van=HH:mm&tot=HH:mm` (form → confirmation shown in place). The slot lives in the URL, so results are shareable.
- **Castle detail view:** `/?datum=…&van=…&tot=…&kussen=<slug>` opens a castle's details over the overview (dialog from `sm` up, bottom sheet below; both Radix dialogs). Opening uses `history.pushState` instead of the router, so availability is not re-rendered on the server; back closes it, and closing keeps the slot params. The castle name is a link stretched over the whole card; the reserve buttons sit above it.
- **Root layout** (`src/app/layout.tsx`) now renders a site header and footer around every page, `src/app/reservering/` included; pages only render their content. `lang="nl"`, `robots: noindex`.
- **Availability:** pure rules in `src/lib/availability.ts` (unit-tested, `npm test`), DB reads in `src/server/availability.ts` (one query per day, never cached). The catalogue is cached with `"use cache"` + `cacheTag("castles")` in `src/server/catalogue.ts`; call `revalidateTag("castles")` / `updateTag` after changing castles outside the seed.
- **Create:** `createReservation` in `src/server/reservations.ts` (Server Action): Zod (`src/lib/reservation-form.ts`, shared with the form) → castle active → max open requests per email → availability re-check → insert → `reservations_no_overlap` (23P01) mapped to "just taken" + alternatives. Emails are stored lower-case. The confirmation email is sent via `after()`, so it never delays or fails the request.
- **Prices** are computed, not stored (`src/lib/pricing.ts`); no price columns were added.
- **Delivery radius check** is client-side and advisory: PDOK Locatieserver (free government geocoder) → straight-line distance to the depot (`src/lib/delivery-distance.ts`).
- **shadcn/ui** (radix base, "nova" preset) in `src/components/ui/`; it imports `cn` from the `cn` package (shadcn's own clsx + tailwind-merge replacement). Brand tokens: `brand-navy`, `brand-green(-strong/-soft)` in `globals.css`.
- No changes to schema, migrations, business rules, `local-time` or `reservation-codes`.

## Email & self-service — what was built (workstream 3)

- **Contract unchanged:** `sendReservationConfirmation`, `buildManageUrl`, `siteUrl` keep their signatures. New in `@/lib/email`: `sendReservationMoved`, `sendReservationCancelled` (same never-throw rule). `siteUrl()` now prefers `VERCEL_BRANCH_URL` on Preview deployments, so a test email links to the preview that sent it; set `NEXT_PUBLIC_SITE_URL` for Production only.
- **New shared helper `src/lib/pricing.ts`:** `priceBreakdown(castle, reservation)` → day + setup + generator, VAT 21 % over the subtotal, in cents. The booking form can reuse it so screen and email always show the same total.
- **Dutch strings** for emails and the manage page live in `src/lib/email/messages.nl.ts` (not in `src/i18n/`, to avoid two workstreams editing one file). Merge into `src/i18n/nl.ts` later if wanted.
- **Moving resets the status to `requested`:** a new date needs SBG's planning again. Allowed only to a slot that passes the same rules as a new booking (opening hours, 30-min steps, min. 2 h, ≥ `minDaysAhead`), and only while the *current* date is outside the self-service cutoff (`selfServiceCutoffDays`, 3 in the demo). The move form shows the castle's busy windows per day; the server re-checks and the `reservations_no_overlap` constraint has the last word (23P01 → friendly "taken" message). An optimistic lock on `change_count` stops two tabs from both using the last free move.
- **Manage page** `/reservering/<reference>?token=…`: token compared by hash with `timingSafeEqual`; any mismatch shows one generic "not found". Page is `noindex` and `Referrer-Policy: no-referrer` (the URL carries the token). Every Server Action re-verifies the token. After a change the action redirects to `…&done=moved|cancelled` to show the success notice.
- **`.ics`:** hand-written RFC 5545 with a `VTIMEZONE` for Europe/Amsterdam; UID = reservation id, `SEQUENCE` = `change_count`, so the file from the "moved" email replaces the earlier calendar entry. Cancel emails carry no `.ics`.
- **Contact details:** emails and the manage page link to sbgverhuur.nl instead of listing a phone number or address we have not verified.
- **Scripts (shared `package.json`):** `npm run email:dev` (React Email preview on :3001), `npm run email:test -- <address> [kinds]` (sends the emails with sample data). Setup for real delivery: `docs/email-setup.md`.
- **"Bevestigd" email** (`sendReservationConfirmed({ reservation, castle })`, never throws): sent from the `/beheer` confirm action after the response (`after()`), like the admin cancellation. Only the token's hash is stored, so it has no manage link and points to the link in the first email. Its `.ics` has `STATUS:CONFIRMED`, the same UID and the current `change_count` as `SEQUENCE` (confirming does not bump `change_count`); calendars treat it as the newer version by its later `DTSTAMP`. Idempotency key `confirmed/<id>/<change_count>`, so a reservation that is moved and confirmed again gets a new email.
