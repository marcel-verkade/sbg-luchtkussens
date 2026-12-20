/**
 * Availability rules as pure functions (no database access), so they can run anywhere and be tested in isolation.
 *
 * A castle is free for a requested slot when no non-cancelled reservation's blocked range
 * [startsAt, blockedUntil) overlaps [start, end + castle.bufferMinutes). This mirrors the
 * `reservations_no_overlap` exclusion constraint, which stays the final guard.
 *
 * Timestamps are Dutch wall-clock strings "YYYY-MM-DD HH:mm:ss"; in that fixed format
 * string comparison equals time comparison.
 */
import { businessRules } from "@/config/business-rules";
import { addDays, addMinutes, nextSaturday, toLocalTimestamp, todayInAmsterdam } from "@/lib/local-time";

export interface Slot {
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:mm" */
  start: string;
  /** "HH:mm" */
  end: string;
}

/** A stored booking as far as availability is concerned. */
export interface BlockedRange {
  castleId: string;
  startsAt: string;
  endsAt: string;
  blockedUntil: string;
}

export type CastleAvailability =
  | { status: "free" }
  | {
      status: "taken";
      /** Booked event times on this day (without buffer), for the "bezet 10:00–16:00" hint. */
      busy: { start: string; end: string }[];
      /** Nearest free slot on the same day, same length if possible; null when the day is full. */
      suggestion: Slot | null;
    };

// ── Time helpers ──────────────────────────────────────────────────────

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "2026-12-26 13:00:00" → "13:00" */
export function timeOf(ts: string): string {
  return ts.slice(11, 16);
}

/** Every selectable time between opening and closing, in time steps. */
export function timeOptions(): string[] {
  const { openingTime, closingTime, timeStepMinutes } = businessRules;
  const out: string[] = [];
  for (let t = timeToMinutes(openingTime); t <= timeToMinutes(closingTime); t += timeStepMinutes) {
    out.push(minutesToTime(t));
  }
  return out;
}

export function durationMinutes(slot: Pick<Slot, "start" | "end">): number {
  return timeToMinutes(slot.end) - timeToMinutes(slot.start);
}

/** First and last bookable date, "YYYY-MM-DD". */
export function bookableDateRange(today: string = todayInAmsterdam()): { min: string; max: string } {
  return { min: addDays(today, businessRules.minDaysAhead), max: addDays(today, businessRules.maxDaysAhead) };
}

/** Sensible first slot to show: the coming Saturday, early afternoon. */
export function defaultSlot(today: string = todayInAmsterdam()): Slot {
  return { date: nextSaturday(bookableDateRange(today).min), start: "12:00", end: "17:00" };
}

// ── Validation ────────────────────────────────────────────────────────

export type SlotIssue = "date" | "dateRange" | "time" | "order" | "minDuration" | "openingHours";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Checks a slot against the business rules; returns the first problem found, or null. */
export function slotIssue(slot: Slot, today: string = todayInAmsterdam()): SlotIssue | null {
  if (!DATE_RE.test(slot.date) || Number.isNaN(Date.parse(slot.date))) return "date";
  const { min, max } = bookableDateRange(today);
  if (slot.date < min || slot.date > max) return "dateRange";
  if (!TIME_RE.test(slot.start) || !TIME_RE.test(slot.end)) return "time";
  const { openingTime, closingTime, timeStepMinutes, minDurationMinutes } = businessRules;
  const s = timeToMinutes(slot.start);
  const e = timeToMinutes(slot.end);
  if (s % timeStepMinutes !== 0 || e % timeStepMinutes !== 0) return "time";
  if (s < timeToMinutes(openingTime) || e > timeToMinutes(closingTime)) return "openingHours";
  if (e <= s) return "order";
  if (e - s < minDurationMinutes) return "minDuration";
  return null;
}

/** Reads a slot from URL search params (?datum=…&van=…&tot=…), falling back to the default slot. */
export function slotFromSearchParams(params: Record<string, string | string[] | undefined>): {
  slot: Slot;
  issue: SlotIssue | null;
} {
  const pick = (key: string) => {
    const v = params[key];
    return typeof v === "string" ? v : undefined;
  };
  const fallback = defaultSlot();
  const slot: Slot = {
    date: pick("datum") ?? fallback.date,
    start: pick("van") ?? fallback.start,
    end: pick("tot") ?? fallback.end,
  };
  return { slot, issue: slotIssue(slot) };
}

export function slotSearchParams(slot: Slot): string {
  return new URLSearchParams({ datum: slot.date, van: slot.start, tot: slot.end }).toString();
}

// ── Overlap ───────────────────────────────────────────────────────────

/** Half-open ranges [aStart, aEnd) and [bStart, bEnd) overlap. */
function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** The range a new booking would block: [start, end + buffer). */
export function requestedRange(slot: Slot, bufferMinutes: number): { from: string; until: string } {
  const endsAt = toLocalTimestamp(slot.date, slot.end);
  return { from: toLocalTimestamp(slot.date, slot.start), until: addMinutes(endsAt, bufferMinutes) };
}

export function isSlotFree(slot: Slot, bufferMinutes: number, blocked: BlockedRange[]): boolean {
  const { from, until } = requestedRange(slot, bufferMinutes);
  return !blocked.some((b) => overlaps(from, until, b.startsAt, b.blockedUntil));
}

/**
 * Nearest free slot on the same day. Tries the requested length first; if nothing that long fits,
 * the longest free window of at least the minimum duration. Ties prefer the later start.
 */
export function suggestSlot(slot: Slot, bufferMinutes: number, blocked: BlockedRange[]): Slot | null {
  const { openingTime, closingTime, timeStepMinutes, minDurationMinutes } = businessRules;
  const open = timeToMinutes(openingTime);
  const close = timeToMinutes(closingTime);
  const wanted = durationMinutes(slot);
  const requestedStart = timeToMinutes(slot.start);

  const fits = (s: number, e: number) =>
    isSlotFree({ date: slot.date, start: minutesToTime(s), end: minutesToTime(e) }, bufferMinutes, blocked);

  const closest = (candidates: Slot[]) =>
    candidates.sort((a, b) => {
      const da = Math.abs(timeToMinutes(a.start) - requestedStart);
      const db = Math.abs(timeToMinutes(b.start) - requestedStart);
      return da - db || timeToMinutes(b.start) - timeToMinutes(a.start);
    })[0] ?? null;

  const sameLength: Slot[] = [];
  for (let s = open; s + wanted <= close; s += timeStepMinutes) {
    if (fits(s, s + wanted)) sameLength.push({ date: slot.date, start: minutesToTime(s), end: minutesToTime(s + wanted) });
  }
  if (sameLength.length > 0) return closest(sameLength);

  // Shorter fallback: for each start, the longest free end.
  let best: Slot[] = [];
  let bestLength = 0;
  for (let s = open; s + minDurationMinutes <= close; s += timeStepMinutes) {
    let longest = 0;
    for (let e = s + minDurationMinutes; e <= close; e += timeStepMinutes) {
      if (fits(s, e)) longest = e - s;
      else break;
    }
    if (longest === 0) continue;
    const candidate = { date: slot.date, start: minutesToTime(s), end: minutesToTime(s + longest) };
    if (longest > bestLength) {
      best = [candidate];
      bestLength = longest;
    } else if (longest === bestLength) {
      best.push(candidate);
    }
  }
  return closest(best);
}

/** Availability of one castle for a slot, given the bookings that touch that day. */
export function castleAvailability(
  castle: { id: string; bufferMinutes: number },
  slot: Slot,
  blocked: BlockedRange[],
): CastleAvailability {
  const own = blocked.filter((b) => b.castleId === castle.id);
  if (isSlotFree(slot, castle.bufferMinutes, own)) return { status: "free" };
  return {
    status: "taken",
    busy: own
      .filter((b) => b.startsAt.startsWith(slot.date))
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
      .map((b) => ({ start: timeOf(b.startsAt), end: timeOf(b.endsAt) })),
    suggestion: suggestSlot(slot, castle.bufferMinutes, own),
  };
}

/** Window of stored bookings that can touch a day: anything blocking between its midnight and the next morning. */
export function dayWindow(date: string): { from: string; until: string } {
  return { from: `${date} 00:00:00`, until: `${addDays(date, 1)} 06:00:00` };
}
