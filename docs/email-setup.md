# Email setup (Resend)

The app sends four emails: the confirmation after a reservation request (with an `.ics`
calendar file), a "bevestigd" email when an employee confirms the request in `/beheer` (with an
updated `.ics`), and a short notice after the reservation is moved or cancelled.
Code: `src/lib/email/` (sending, `.ics`, view model, Dutch strings) and `src/emails/` (React Email templates).

**Without `RESEND_API_KEY` nothing is sent:** every email is printed to the server log
(`[email:dev] …`), including the manage link, so local development works without an account.

## 1. Resend account and domain (EU region)

1. Sign up at <https://resend.com> and open **Domains → Add domain**.
2. Domain: `mail.stiptov.nl`. Region: **Ireland (eu-west-1)**, so mail is sent from the EU.
   The region is fixed per domain; it cannot be changed later (you would delete and re-add the domain).
3. Resend now shows the DNS records to add. Add them at the DNS host of `stiptov.nl`
   (if the domain is on Vercel: *Vercel → Domains → stiptov.nl → DNS Records*).

Typical records for `mail.stiptov.nl` in the EU region. **Copy the exact values from the
Resend dashboard**, especially the DKIM key, which is unique to your account:

| Type | Name (host, in the `stiptov.nl` zone) | Value | Priority |
|---|---|---|---|
| MX  | `send.mail` | `feedback-smtp.eu-west-1.amazonses.com` | 10 |
| TXT | `send.mail` | `v=spf1 include:amazonses.com ~all` | |
| TXT | `resend._domainkey.mail` | `p=MIGfMA0G…` (DKIM public key from Resend) | |
| TXT | `_dmarc.mail` *(recommended)* | `v=DMARC1; p=none;` | |

Some DNS panels want the full name (`send.mail.stiptov.nl`), others only the part before the zone
(`send.mail`); Vercel wants the short form. The MX/SPF records sit on the `send.` subdomain, so
they don't touch any existing mail setup on `stiptov.nl` itself.

4. Click **Verify DNS records** in Resend. Usually verified within minutes; it can take up to a few hours.
5. Optional: under the domain's settings, leave click/open tracking **off**. Tracking rewrites links,
   and the manage link carries a secret token that should not pass through a tracking redirect.

## 2. API key

**API Keys → Create API key**: name `sbg-luchtkussens`, permission **Sending access**,
domain `mail.stiptov.nl`. Copy the key (`re_…`); it is shown only once.

## 3. Environment variables in Vercel

| Variable | Value | Environments |
|---|---|---|
| `RESEND_API_KEY` | `re_…` | Production, Preview, Development |
| `EMAIL_FROM` | `Luchtkussen reserveren (demo) <reserveringen@mail.stiptov.nl>` | Production, Preview, Development *(optional: this is the default)* |
| `EMAIL_REPLY_TO` | an inbox you read, if replies should reach you | optional |
| `NEXT_PUBLIC_SITE_URL` | `https://sbg-luchtkussens.vercel.app` (or the custom domain) | **Production only** |

Set `NEXT_PUBLIC_SITE_URL` only for Production: on Preview deployments the manage link in the email
automatically points to that branch's own preview URL (`VERCEL_BRANCH_URL`).

Via the dashboard: *Project → Settings → Environment Variables → Add*, tick the environments.
Or with the CLI, from the project folder:

```powershell
vercel env add RESEND_API_KEY production
```

```powershell
vercel env add RESEND_API_KEY preview
```

```powershell
vercel env add RESEND_API_KEY development
```

Env changes apply to **new** deployments only: redeploy (or push a commit) afterwards.

## 4. Use it locally

```powershell
vercel env pull .env.local
```

This rewrites `.env.local` with the Development values, including `RESEND_API_KEY`.
Restart `npm run dev` afterwards. Remove the key from `.env.local` to go back to the log-only fallback.

## 5. Test

- **Preview the templates** (no sending): `npm run email:dev` → <http://localhost:3001>.
  Shows the four emails with sample data, plus a compatibility check for Gmail/Outlook/Apple Mail.
- **Send the emails with sample data**: `npm run email:test -- you@example.org`, or only some:
  `npm run email:test -- you@example.org confirmed` (kinds: `confirmation,confirmed,moved,cancelled`).
  Without a key they are printed; with a key they are sent. Without an address they go to
  `delivered@resend.dev`, Resend's test inbox (shows up in the Resend dashboard, nobody receives it).
- **End to end**: make a reservation on the site with your own address and open the manage link.

## Limits and notes

- Resend's free plan: 100 emails/day, 3,000/month. Plenty for a demo.
- Sends use an idempotency key per reservation event, so a retried request doesn't send twice.
- A failed send never breaks a reservation: the functions log the error and return `false`.
- Anyone can enter any address in the demo form, so the site can send mail to strangers. The
  reservation endpoint's rate limit and the max-open-requests-per-email rule (see `docs/decisions.md`)
  keep that in check.
