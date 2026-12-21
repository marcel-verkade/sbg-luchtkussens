/**
 * All tunable business rules in one place (see docs/decisions.md).
 * Changing a rule here changes it everywhere: availability, form validation, manage page.
 */
export const businessRules = {
  /** Earliest start and latest end of an event, local time. */
  openingTime: "08:00",
  closingTime: "22:00",
  /** Shortest booking allowed. */
  minDurationMinutes: 120,
  /** Times in the form move in these steps. */
  timeStepMinutes: 30,
  /** How far ahead customers can book. */
  maxDaysAhead: 365,
  /** Earliest booking: not today, so SBG can plan the delivery. */
  minDaysAhead: 1,

  /** Self-service cancel/move allowed until this many days before the event. */
  // Demo value: 3 so testers can try cancel/move on the coming Saturday. A real policy would likely be 7.
  selfServiceCutoffDays: 3,
  /** How often a customer may move a reservation themselves. */
  maxSelfServiceMoves: 1,
  /** Open (requested/confirmed, future) reservations allowed per email address. */
  // Demo value: 5 so a reviewer can book, move and cancel with one address. Adjustable per policy.
  maxOpenReservationsPerEmail: 5,

  /** Delivery radius from SBG's depot, in km (straight line as an approximation). Coordinates approximate. */
  deliveryRadiusKm: 40,
  depot: { street: "Dijkgraafstraat 4", postcode: "2288 JA", city: "Rijswijk", lat: 52.0257, lng: 4.3418 },

  vatRate: 0.21,
  /** Extras, euro cents excl. VAT. */
  generatorCents: 8000,
} as const;

export type BusinessRules = typeof businessRules;
