/** Date helpers for the admin screens. Dates are "YYYY-MM-DD" (Dutch calendar day). */
import { addDays } from "@/lib/local-time";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** A valid "YYYY-MM-DD" from a search param, or null. */
export function parseDateParam(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !DATE_RE.test(v)) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v ? null : v;
}

/** Monday of the ISO week that contains `date`. */
export function mondayOf(date: string): string {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(date, -((day + 6) % 7));
}

/** Minutes since midnight for "YYYY-MM-DD HH:mm:ss" on `date`; clamps to 0 / 1440 for other days. */
export function minutesOnDay(ts: string, date: string): number {
  const day = ts.slice(0, 10);
  if (day < date) return 0;
  if (day > date) return 24 * 60;
  return Number(ts.slice(11, 13)) * 60 + Number(ts.slice(14, 16));
}

/** "2026-12-26 13:00:00" → "13:00" */
export function timeOf(ts: string): string {
  return ts.slice(11, 16);
}

/** "HH:mm" → minutes */
export function toMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

/** Current wall-clock time in the Netherlands, "HH:mm". */
export function nowTimeInAmsterdam(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("nl-NL", {
    timeZone: "Europe/Amsterdam",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

/** A timestamptz → "21 dec 2026, 14:05" in Dutch time. */
export function formatDateTime(value: Date | string): string {
  return new Intl.DateTimeFormat("nl-NL", {
    timeZone: "Europe/Amsterdam",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(typeof value === "string" ? new Date(value) : value);
}
