import { businessRules } from "@/config/business-rules";
import type { Castle, Reservation } from "@/db/schema";

/**
 * Price of one reservation, in euro cents. Prices in the catalogue are excl. VAT;
 * VAT is computed once over the subtotal and rounded to whole cents.
 *
 * Shared helper (email + manage page; the booking form may reuse it): see docs/decisions.md.
 */
export interface PriceBreakdown {
  dayCents: number;
  setupCents: number;
  generatorCents: number;
  subtotalExclVatCents: number;
  vatCents: number;
  totalInclVatCents: number;
}

type PricedCastle = Pick<Castle, "pricePerDayCents" | "setupFullCents" | "setupAssistedCents" | "setupSelfCents">;
type PricedReservation = Pick<Reservation, "setupOption" | "needsGenerator">;

export function setupPriceCents(castle: PricedCastle, option: Reservation["setupOption"]): number {
  switch (option) {
    case "full":
      return castle.setupFullCents;
    case "assisted":
      return castle.setupAssistedCents;
    case "self":
      return castle.setupSelfCents;
  }
}

export function priceBreakdown(castle: PricedCastle, reservation: PricedReservation): PriceBreakdown {
  const dayCents = castle.pricePerDayCents;
  const setupCents = setupPriceCents(castle, reservation.setupOption);
  const generatorCents = reservation.needsGenerator ? businessRules.generatorCents : 0;
  const subtotalExclVatCents = dayCents + setupCents + generatorCents;
  const vatCents = Math.round(subtotalExclVatCents * businessRules.vatRate);
  return {
    dayCents,
    setupCents,
    generatorCents,
    subtotalExclVatCents,
    vatCents,
    totalInclVatCents: subtotalExclVatCents + vatCents,
  };
}
