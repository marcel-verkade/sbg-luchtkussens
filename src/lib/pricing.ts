/**
 * Price indication for a reservation request. Amounts in euro cents; castle prices are excl. VAT.
 * The demo stores no prices: SBG confirms the final price, so this is computed on the fly
 * from the same inputs on the client (live summary) and the server (confirmation).
 */
import { businessRules } from "@/config/business-rules";

export type SetupOption = "full" | "assisted" | "self";
export const SETUP_OPTIONS: readonly SetupOption[] = ["full", "assisted", "self"] as const;

export interface CastlePrices {
  pricePerDayCents: number;
  setupFullCents: number;
  setupAssistedCents: number;
  setupSelfCents: number;
}

export interface PriceInput {
  setupOption: SetupOption;
  needsGenerator: boolean;
}

export type PriceLineKind = "rental" | "setup" | "generator";

export interface PriceLine {
  kind: PriceLineKind;
  cents: number;
}

export interface PriceSummary {
  lines: PriceLine[];
  subtotalCents: number;
  vatCents: number;
  totalCents: number;
}

export function setupPriceCents(castle: CastlePrices, option: SetupOption): number {
  switch (option) {
    case "full":
      return castle.setupFullCents;
    case "assisted":
      return castle.setupAssistedCents;
    case "self":
      return castle.setupSelfCents;
  }
}

export function priceSummary(castle: CastlePrices, input: PriceInput): PriceSummary {
  const lines: PriceLine[] = [
    { kind: "rental", cents: castle.pricePerDayCents },
    { kind: "setup", cents: setupPriceCents(castle, input.setupOption) },
  ];
  if (input.needsGenerator) lines.push({ kind: "generator", cents: businessRules.generatorCents });

  const subtotalCents = lines.reduce((sum, l) => sum + l.cents, 0);
  const vatCents = Math.round(subtotalCents * businessRules.vatRate);
  return { lines, subtotalCents, vatCents, totalCents: subtotalCents + vatCents };
}

/** Amount incl. VAT, rounded the same way as `priceSummary`. */
export function withVatCents(cents: number): number {
  return cents + Math.round(cents * businessRules.vatRate);
}

const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

/** 12350 → "€ 123,50" */
export function formatEuro(cents: number): string {
  return euro.format(cents / 100);
}

/** Flat breakdown used by the emails and the manage page; same numbers as `priceSummary`. */
export interface PriceBreakdown {
  dayCents: number;
  setupCents: number;
  generatorCents: number;
  subtotalExclVatCents: number;
  vatCents: number;
  totalInclVatCents: number;
}

export function priceBreakdown(castle: CastlePrices, input: PriceInput): PriceBreakdown {
  const summary = priceSummary(castle, input);
  const cents = (kind: PriceLineKind) => summary.lines.find((l) => l.kind === kind)?.cents ?? 0;
  return {
    dayCents: cents("rental"),
    setupCents: cents("setup"),
    generatorCents: cents("generator"),
    subtotalExclVatCents: summary.subtotalCents,
    vatCents: summary.vatCents,
    totalInclVatCents: summary.totalCents,
  };
}
