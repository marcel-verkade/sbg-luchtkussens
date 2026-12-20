import { addDays, nextSaturday } from "@/lib/local-time";

/**
 * Sample reservations so a fresh demo already shows booked castles.
 * Dates are relative to the day the seed runs: the coming Saturday is busy,
 * the Saturday after has a few bookings, so the availability check is visible at once.
 * All sample customers use @example.com, which the seed uses to find and replace them.
 */
export interface ReservationSeed {
  castleSlug: string;
  /** Days after the coming Saturday (0 = that Saturday). */
  dayOffset: number;
  start: string;
  end: string;
  status: "requested" | "confirmed";
  customerName: string;
  city: string;
}

export const SAMPLE_EMAIL_DOMAIN = "example.com";

export const sampleReservations: ReservationSeed[] = [
  { castleSlug: "unicorn-combo-slide", dayOffset: 0, start: "10:00", end: "16:00", status: "confirmed", customerName: "Familie de Vries", city: "Delft" },
  { castleSlug: "dino-combo-slide", dayOffset: 0, start: "12:00", end: "17:00", status: "confirmed", customerName: "OBS De Regenboog", city: "Rijswijk" },
  { castleSlug: "stormbaan-formule-1", dayOffset: 0, start: "09:00", end: "17:00", status: "confirmed", customerName: "Sportvereniging Den Hoorn", city: "Den Hoorn" },
  { castleSlug: "boog", dayOffset: 0, start: "13:00", end: "18:00", status: "requested", customerName: "Sanne Jansen", city: "Den Haag" },
  { castleSlug: "ips-stormbaan-time-run", dayOffset: 0, start: "10:00", end: "15:00", status: "confirmed", customerName: "Bedrijfsfeest Hofpoort", city: "Zoetermeer" },
  { castleSlug: "krokodil-multiplay", dayOffset: 1, start: "11:00", end: "15:00", status: "requested", customerName: "Mark Bakker", city: "Pijnacker" },
  { castleSlug: "stormbaan-kasteel", dayOffset: 7, start: "10:00", end: "18:00", status: "confirmed", customerName: "Buurtvereniging Hoornwijck", city: "Rijswijk" },
  { castleSlug: "unicorn-combo-slide", dayOffset: 7, start: "14:00", end: "18:00", status: "requested", customerName: "Lotte Visser", city: "Delft" },
];

export function sampleDate(dayOffset: number, today: string): string {
  // Start from tomorrow so "the coming Saturday" is never today.
  return addDays(nextSaturday(addDays(today, 1)), dayOffset);
}
