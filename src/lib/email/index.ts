/**
 * Email contract between the reservation flow (UI workstream) and the email workstream.
 *
 * The UI workstream CALLS these functions after a reservation is stored.
 * The email workstream OWNS this folder and replaces the stub bodies with Resend + React Email.
 * Keep the signatures stable; if one must change, note it in docs/decisions.md.
 */
import type { Castle, Reservation } from "@/db/schema";

export interface ReservationEmailInput {
  reservation: Reservation;
  castle: Castle;
  /** Plain manage-link token (only its hash is stored). Needed to build the link in the email. */
  manageToken: string;
}

/** Public base URL of the site, without trailing slash. */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** Link to the customer's manage page: /reservering/<reference>?token=… */
export function buildManageUrl(reference: string, token: string): string {
  return `${siteUrl()}/reservering/${encodeURIComponent(reference)}?token=${encodeURIComponent(token)}`;
}

/** Sent right after a reservation request is stored. Must not throw: log and return false on failure. */
export async function sendReservationConfirmation(input: ReservationEmailInput): Promise<boolean> {
  // STUB — replaced by the email workstream.
  console.info(
    `[email stub] confirmation for ${input.reservation.reference} → ${input.reservation.email}: ` +
      buildManageUrl(input.reservation.reference, input.manageToken),
  );
  return true;
}
