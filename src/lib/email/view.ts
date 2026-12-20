import type { Castle, Reservation } from "@/db/schema";
import { priceBreakdown } from "@/lib/pricing";
import { emailNl } from "./messages.nl";

/*
 * Turns DB rows into plain, pre-formatted values for the email templates and the manage page.
 * Templates stay dumb (no DB types, no formatting logic) and can be previewed with sample data.
 */

const dateFormatter = new Intl.DateTimeFormat("nl-NL", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC", // the input is already Dutch wall-clock time
});

const euroFormatter = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

/** "2026-12-26 13:00:00" → "zaterdag 26 december 2026" */
export function formatDate(localTimestamp: string): string {
  return dateFormatter.format(new Date(`${localTimestamp.slice(0, 10)}T00:00:00Z`));
}

/** "2026-12-26 13:00:00" → "13:00" */
export function formatTime(localTimestamp: string): string {
  return localTimestamp.slice(11, 16);
}

export function formatEuro(cents: number): string {
  return euroFormatter.format(cents / 100);
}

export interface PriceLineView {
  label: string;
  amount: string;
}

export interface ReservationView {
  reference: string;
  customerName: string;
  firstName: string;
  castleName: string;
  castleImageUrl: string;
  castleUrl: string;
  date: string;
  startTime: string;
  endTime: string;
  addressLines: [string, string];
  setup: string;
  delivery: string;
  extras: string[];
  notes: string | null;
  status: Reservation["status"];
  statusLabel: string;
  statusExplanation: string;
  priceLines: PriceLineView[];
  subtotal: string;
  vat: string;
  total: string;
}

export function reservationView(reservation: Reservation, castle: Castle): ReservationView {
  const price = priceBreakdown(castle, reservation);
  const priceLines: PriceLineView[] = [
    { label: emailNl.price.day, amount: formatEuro(price.dayCents) },
    {
      label: emailNl.setupOption[reservation.setupOption],
      amount: formatEuro(price.setupCents),
    },
  ];
  if (price.generatorCents > 0) {
    priceLines.push({ label: emailNl.price.generator, amount: formatEuro(price.generatorCents) });
  }

  return {
    reference: reservation.reference,
    customerName: reservation.customerName,
    firstName: reservation.customerName.trim().split(/\s+/)[0] ?? reservation.customerName,
    castleName: castle.name,
    castleImageUrl: castle.imageUrl,
    castleUrl: castle.sourceUrl,
    date: formatDate(reservation.startsAt),
    startTime: formatTime(reservation.startsAt),
    endTime: formatTime(reservation.endsAt),
    addressLines: [reservation.street, `${reservation.postcode} ${reservation.city}`],
    setup: emailNl.setupOption[reservation.setupOption],
    delivery: reservation.delivery ? emailNl.delivery.yes : emailNl.delivery.no,
    extras: reservation.needsGenerator ? [emailNl.labels.generator] : [],
    notes: reservation.notes?.trim() || null,
    status: reservation.status,
    statusLabel: emailNl.status[reservation.status],
    statusExplanation: emailNl.statusExplanation[reservation.status],
    priceLines,
    subtotal: formatEuro(price.subtotalExclVatCents),
    vat: formatEuro(price.vatCents),
    total: formatEuro(price.totalInclVatCents),
  };
}
