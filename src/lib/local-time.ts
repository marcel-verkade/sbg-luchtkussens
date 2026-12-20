/**
 * Helpers for Dutch wall-clock timestamps stored as "YYYY-MM-DD HH:mm:ss" strings.
 * The arithmetic runs in UTC so no time-zone or DST shift can creep in.
 */

/** "2026-12-26" + "13:00" → "2026-12-26 13:00:00" */
export function toLocalTimestamp(date: string, time: string): string {
  return `${date} ${time.length === 5 ? `${time}:00` : time}`;
}

function parse(ts: string): Date {
  return new Date(`${ts.replace(" ", "T")}Z`);
}

function format(d: Date): string {
  return d.toISOString().slice(0, 19).replace("T", " ");
}

export function addMinutes(ts: string, minutes: number): string {
  return format(new Date(parse(ts).getTime() + minutes * 60_000));
}

/** "2026-12-26" plus n days → "2026-12-31" */
export function addDays(date: string, days: number): string {
  return format(new Date(parse(`${date} 00:00:00`).getTime() + days * 86_400_000)).slice(0, 10);
}

/** Today's date in the Netherlands, "YYYY-MM-DD". */
export function todayInAmsterdam(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(now);
}

/** First Saturday on or after `date`. */
export function nextSaturday(date: string): string {
  const day = parse(`${date} 00:00:00`).getUTCDay(); // 0 = Sunday
  return addDays(date, (6 - day + 7) % 7);
}
