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
`id`, `reference` (e.g. `SBG-2026-0042`), `castle_id`,
`event_date`, `start_time`, `end_time` (stored also as a time range for the overlap constraint),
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
- Self-service **cancel**: free until 7 days before the event; later → "request cancellation" (handled by a person).
- Self-service **move**: max 1×, only to an available slot, same 7-day cutoff.
- Abuse limits: rate limit on the reservation endpoint; max open requests per email address.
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

1. **Foundation** (main session): repo, stack, schema, seed data, deploy pipeline.
2. **UI**: availability → form → confirmation flow, polish.
3. **Email**: Resend + domain verification, templates, `.ics`, manage link.
4. **Docs**: README + one-A4 PDF (includes the multi-session AI workflow as part of the approach).
