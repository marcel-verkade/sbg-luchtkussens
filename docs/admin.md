# Beheer (admin screens)

`/beheer` is the employee side of the demo: it replaces SBG's Excel sheet and closes the
status loop *aangevraagd → bevestigd* (or *geannuleerd*). UI in Dutch, code in English.

| Screen | URL | What it does |
|---|---|---|
| Planning | `/beheer` | Day or week timeline, one row per castle. Blocks coloured by status (green = bevestigd, amber with dashed edge = aangevraagd); the hatched tail after each block is the castle's buffer (`blocked_until`), the same range the database uses against double bookings. Defaults to the coming Saturday. Click a block for the details panel (customer, contact, address, setup option, generator, delivery, notes, price indication via `priceSummary`) with Bevestigen / Annuleren. |
| Aanvragen | `/beheer/aanvragen` | List with filters (status, event date range, search on reference / name / email). Defaults to open requests from today. Bevestigen and Annuleren per row (cancelling asks for a second click). |
| Kaart | `/beheer/kaart` | "Waar staan de kussens?": the day's non-cancelled bookings on an OpenStreetMap map, with the depot in Rijswijk and the 40 km delivery radius. |

A KPI row on every screen shows reservations this week, open requests and castles out today.
All view state (date, view, filters, open reservation) lives in the URL, so views can be shared and reloaded.

## Access: one shared demo password

This is deliberately **not** user management. There is one password for everyone:

1. The login form (`/beheer/login`) compares the password with `ADMIN_PASSWORD` (constant-time).
2. On success the server sets an httpOnly, `SameSite=Lax` cookie `sbg_admin` (path `/beheer`, `Secure` in production, 12 hours) holding `<expiry>.<HMAC-SHA256(ADMIN_SECRET, expiry)>`. It cannot be forged or extended without the secret.
3. Every admin page section **and every server action** checks the cookie again (`requireAdmin()` / `isAdmin()` in `src/app/beheer/_lib/auth.ts`); hiding a button is not treated as security.
4. "Uitloggen" deletes the cookie. Changing `ADMIN_SECRET` logs everybody out.

Without both variables the login form says beheer is not configured, and nobody gets in.

### Environment variables

| Variable | What | Example |
|---|---|---|
| `ADMIN_PASSWORD` | The shared demo password employees type in. | any passphrase |
| `ADMIN_SECRET` | Key that signs the session cookie. Long and random; never shown to anyone. | output of the command below |

Generate a secret:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

**Locally:** add both lines to `.env.local` (not committed) and restart `npm run dev`.

**On Vercel:** Project → Settings → Environment Variables → add `ADMIN_PASSWORD` and `ADMIN_SECRET`
for *Production* and *Preview* (mark `ADMIN_SECRET` as *Sensitive*), then redeploy. Or with the CLI:

```powershell
vercel env add ADMIN_PASSWORD preview
```

```powershell
vercel env add ADMIN_SECRET preview
```

(repeat with `production`), then redeploy so the new values are picked up.

## Status changes

- **Bevestigen:** `requested → confirmed`. The update only matches rows that are still `requested`, so a double click or two employees at once cannot do harm; the second one sees "status is intussen gewijzigd".
- **Annuleren:** `requested | confirmed → cancelled`, sets `cancelled_at`. The slot is free again at once, because the overlap constraint ignores cancelled rows.
- After each change the whole `/beheer` tree is revalidated (planning, list, map, KPIs).
- **Emails:** cancelling sends the customer the "geannuleerd" email (`sendReservationCancelled` from `@/lib/email`, inside `after()`, so mail never delays or fails the action). A "bevestigd" email does not exist yet: see `// TODO(email)` in `src/app/beheer/actions.ts`.

## Map and geocoding

`src/lib/geocode.ts` turns an event address into coordinates with **PDOK Locatieserver**
(Dutch government, free, no key). PDOK's free search is fuzzy and always returns *something*, so each
result is checked against the input before it is used, falling back from precise to coarse:
address (street + postcode must match) → postcode (its town must match) → town centre. The panel next to
the map says when a location is approximate. Searches are biased towards the depot (there is a Den Hoorn
near Delft and one on Texel), and "Den Haag" is mapped to PDOK's official "'s-Gravenhage".

Results are cached on the server for a week (`"use cache"`, keyed on the address only, never on a name);
failures are not cached. When PDOK is down or an address cannot be placed, the page still works and lists
the address under the map instead. Tiles: OpenStreetMap, with attribution shown. Leaflet loads in the browser only.

The seed data uses a placeholder street ("Voorbeeldstraat 1, 2280 AA"), so seed bookings land on their
town centre; real requests with real addresses land on the address.

## Code map

| Path | Role |
|---|---|
| `src/app/beheer/login/` | Login page |
| `src/app/beheer/(dashboard)/` | Layout (nav, logout, KPIs), planning, aanvragen, kaart |
| `src/app/beheer/actions.ts` | Server actions: login, logout, confirm, cancel |
| `src/app/beheer/_components/` | Timeline, details panel, status actions, map, … |
| `src/app/beheer/_lib/` | Auth, admin copy (Dutch), date and URL helpers |
| `src/server/admin.ts` | Queries and status updates (callers check the session) |
| `src/lib/geocode.ts` | PDOK geocoding with validation and caching |

## Future steps

Personal accounts with roles (e.g. via an identity provider), an audit log of who confirmed or cancelled
what, drag-and-drop rescheduling in the timeline, route planning for the delivery van over the day's map,
and rate limiting on the login form.
