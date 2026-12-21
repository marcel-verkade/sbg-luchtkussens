/**
 * Email contract between the reservation flow (UI workstream) and the email workstream.
 *
 * The UI workstream CALLS these functions after a reservation is stored.
 * The email workstream OWNS this folder. Keep the signatures stable; if one must change,
 * note it in docs/decisions.md.
 *
 * Every send function never throws: it logs and returns false on failure, so a mail
 * problem can never undo or break a stored reservation.
 */
import { createElement, type ReactElement } from "react";
import { render } from "@react-email/render";
import { Resend } from "resend";
import { businessRules } from "@/config/business-rules";
import type { Castle, Reservation } from "@/db/schema";
import ReservationCancelled from "@/emails/reservation-cancelled";
import ReservationConfirmation from "@/emails/reservation-confirmation";
import ReservationConfirmed from "@/emails/reservation-confirmed";
import ReservationMoved from "@/emails/reservation-moved";
import { buildIcs } from "./ics";
import { emailNl } from "./messages.nl";
import { formatTime, reservationView } from "./view";

export interface ReservationEmailInput {
  reservation: Reservation;
  castle: Castle;
  /** Plain manage-link token (only its hash is stored). Needed to build the link in the email. */
  manageToken: string;
}

export interface ReservationMovedEmailInput extends ReservationEmailInput {
  /** startsAt / endsAt before the move, Dutch wall-clock "YYYY-MM-DD HH:mm:ss". */
  previous: Pick<Reservation, "startsAt" | "endsAt">;
}

export const DEFAULT_EMAIL_FROM = "Luchtkussen reserveren (demo) <reserveringen@mail.stiptov.nl>";

/** Public base URL of the site, without trailing slash. */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  // Preview deployments link to their own branch URL, so a test email opens the code that sent it.
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL) return `https://${process.env.VERCEL_BRANCH_URL}`;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** Link to the customer's manage page: /reservering/<reference>?token=… */
export function buildManageUrl(reference: string, token: string): string {
  return `${siteUrl()}/reservering/${encodeURIComponent(reference)}?token=${encodeURIComponent(token)}`;
}

/** Sent right after a reservation request is stored. Must not throw: log and return false on failure. */
export async function sendReservationConfirmation(input: ReservationEmailInput): Promise<boolean> {
  const { reservation, castle, manageToken } = input;
  return safely("confirmation", reservation.reference, async () => {
    const view = reservationView(reservation, castle);
    const manageUrl = buildManageUrl(reservation.reference, manageToken);
    return deliver({
      kind: "confirmation",
      to: reservation.email,
      subject: emailNl.confirmation.subject(reservation.reference, castle.name),
      element: createElement(ReservationConfirmation, { view, manageUrl, cutoffDays: businessRules.selfServiceCutoffDays }),
      ics: calendarFile(reservation, castle, manageUrl),
      idempotencyKey: `confirmation/${reservation.id}`,
      devLink: manageUrl,
    });
  });
}

/** Sent after the customer moved the reservation on the manage page. Never throws. */
export async function sendReservationMoved(input: ReservationMovedEmailInput): Promise<boolean> {
  const { reservation, castle, manageToken, previous } = input;
  return safely("moved", reservation.reference, async () => {
    const view = reservationView(reservation, castle);
    const previousView = reservationView({ ...reservation, ...previous }, castle);
    const manageUrl = buildManageUrl(reservation.reference, manageToken);
    return deliver({
      kind: "moved",
      to: reservation.email,
      subject: emailNl.moved.subject(reservation.reference),
      element: createElement(ReservationMoved, {
        view,
        previousDate: `${previousView.date}, ${formatTime(previous.startsAt)} – ${formatTime(previous.endsAt)} uur`,
        manageUrl,
      }),
      ics: calendarFile(reservation, castle, manageUrl),
      idempotencyKey: `moved/${reservation.id}/${reservation.changeCount}`,
      devLink: manageUrl,
    });
  });
}

/** Sent after the customer cancelled on the manage page. Never throws. */
export async function sendReservationCancelled(input: Omit<ReservationEmailInput, "manageToken">): Promise<boolean> {
  const { reservation, castle } = input;
  return safely("cancelled", reservation.reference, async () => {
    const view = reservationView(reservation, castle);
    return deliver({
      kind: "cancelled",
      to: reservation.email,
      subject: emailNl.cancelled.subject(reservation.reference),
      element: createElement(ReservationCancelled, { view, siteUrl: siteUrl() }),
      idempotencyKey: `cancelled/${reservation.id}`,
    });
  });
}

/**
 * Sent when an employee confirms the request in /beheer. Never throws.
 * Only the token's hash is stored, so there is no manage link: the email points to the first one.
 * The .ics keeps the UID and the current changeCount as SEQUENCE, with STATUS:CONFIRMED,
 * so it updates the tentative entry from the first email.
 */
export async function sendReservationConfirmed(input: Omit<ReservationEmailInput, "manageToken">): Promise<boolean> {
  const { reservation, castle } = input;
  return safely("confirmed", reservation.reference, async () => {
    const confirmed = { ...reservation, status: "confirmed" as const };
    const view = reservationView(confirmed, castle);
    return deliver({
      kind: "confirmed",
      to: reservation.email,
      subject: emailNl.confirmed.subject(reservation.reference),
      element: createElement(ReservationConfirmed, { view, cutoffDays: businessRules.selfServiceCutoffDays }),
      ics: calendarFile(confirmed, castle),
      idempotencyKey: `confirmed/${reservation.id}/${reservation.changeCount}`,
    });
  });
}

// ---------------------------------------------------------------------------------------------

/** Same UID for the whole life of a reservation; SEQUENCE grows with each move so calendars update. */
function calendarFile(reservation: Reservation, castle: Castle, manageUrl?: string) {
  const content = buildIcs({
    uid: `${reservation.id}@luchtkussens.stiptov.nl`,
    sequence: reservation.changeCount,
    startsAt: reservation.startsAt,
    endsAt: reservation.endsAt,
    summary: emailNl.calendar.summary(castle.name, reservation.reference),
    description: manageUrl
      ? emailNl.calendar.description(reservation.reference, manageUrl)
      : emailNl.calendar.descriptionConfirmed(reservation.reference),
    location: `${reservation.street}, ${reservation.postcode} ${reservation.city}`,
    url: manageUrl,
    status: reservation.status === "confirmed" ? "CONFIRMED" : "TENTATIVE",
  });
  return { filename: `luchtkussen-${reservation.reference}.ics`, content };
}

interface Delivery {
  kind: string;
  to: string;
  subject: string;
  element: ReactElement;
  ics?: { filename: string; content: string };
  idempotencyKey: string;
  /** Logged in the dev fallback only, so the manage link can be opened without an inbox. */
  devLink?: string;
}

let client: Resend | null | undefined;
function resend(): Resend | null {
  if (client === undefined) client = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
  return client;
}

/**
 * Reserved test domains (RFC 2606/6761) can never receive mail. Sending to them only bounces,
 * which hurts the sending domain's reputation, so seed/test addresses are skipped.
 */
function isUndeliverableTestAddress(address: string): boolean {
  const domain = address.split("@").pop()?.toLowerCase() ?? "";
  return (
    ["example.com", "example.net", "example.org"].includes(domain) ||
    /(^|\.)(example|test|invalid|localhost)$/.test(domain)
  );
}

async function deliver(mail: Delivery): Promise<boolean> {
  if (isUndeliverableTestAddress(mail.to)) {
    console.info(`[email] ${mail.kind} → ${mail.to} skipped (reserved test domain)`);
    return true;
  }

  const [html, text] = await Promise.all([render(mail.element), render(mail.element, { plainText: true })]);
  const api = resend();

  if (!api) {
    // Dev fallback: no API key → print the email instead of sending it.
    console.info(
      [
        `[email:dev] ${mail.kind} → ${mail.to}`,
        `Subject: ${mail.subject}`,
        mail.devLink ? `Link: ${mail.devLink}` : null,
        mail.ics ? `Attachment: ${mail.ics.filename} (${mail.ics.content.length} bytes)` : null,
        "",
        text,
      ]
        .filter((line) => line !== null)
        .join("\n"),
    );
    return true;
  }

  const { data, error } = await api.emails.send(
    {
      from: process.env.EMAIL_FROM || DEFAULT_EMAIL_FROM,
      to: mail.to,
      replyTo: process.env.EMAIL_REPLY_TO || undefined,
      subject: mail.subject,
      html,
      text,
      attachments: mail.ics
        ? [{ filename: mail.ics.filename, content: Buffer.from(mail.ics.content, "utf8"), contentType: "text/calendar; charset=utf-8; method=PUBLISH" }]
        : undefined,
      tags: [{ name: "kind", value: mail.kind }],
    },
    { idempotencyKey: mail.idempotencyKey },
  );

  if (error) {
    console.error(`[email] ${mail.kind} failed: ${error.name}: ${error.message}`);
    return false;
  }
  console.info(`[email] ${mail.kind} sent (${data?.id})`);
  return true;
}

async function safely(kind: string, reference: string, send: () => Promise<boolean>): Promise<boolean> {
  try {
    return await send();
  } catch (err) {
    console.error(`[email] ${kind} for ${reference} threw:`, err);
    return false;
  }
}
