import "server-only";
import { timingSafeEqual } from "node:crypto";
import { and, eq, gt, inArray, lt, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { businessRules } from "@/config/business-rules";
import { db } from "@/db/client";
import { castles, reservations, type Castle, type Reservation } from "@/db/schema";
import { addDays, addMinutes, toLocalTimestamp, todayInAmsterdam } from "@/lib/local-time";
import { hashToken } from "@/lib/reservation-codes";

/*
 * Customer self-service on /reservering/<reference>?token=…: look up, cancel, move.
 * Every entry point re-verifies the token, because Server Actions are plain POST endpoints.
 */

export interface ManagedReservation {
  reservation: Reservation;
  castle: Castle;
}

const REFERENCE_PATTERN = /^SBG-[23456789A-HJKMNP-Z]{4,12}$/;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

/** Returns the reservation only when the token matches; otherwise null (no hint which part was wrong). */
export async function findManagedReservation(reference: string, token: string | undefined): Promise<ManagedReservation | null> {
  const ref = reference.trim().toUpperCase();
  if (!token || !REFERENCE_PATTERN.test(ref) || !TOKEN_PATTERN.test(token)) return null;

  const [row] = await db
    .select({ reservation: reservations, castle: castles })
    .from(reservations)
    .innerJoin(castles, eq(castles.id, reservations.castleId))
    .where(eq(reservations.reference, ref))
    .limit(1);
  if (!row) return null;

  return tokenMatches(token, row.reservation.manageTokenHash) ? row : null;
}

function tokenMatches(token: string, storedHash: string): boolean {
  const given = Buffer.from(hashToken(token), "hex");
  const stored = Buffer.from(storedHash, "hex");
  return given.length === stored.length && timingSafeEqual(given, stored);
}

// --- Rules -------------------------------------------------------------------------------------

export interface ManagePolicy {
  eventDate: string;
  daysUntilEvent: number;
  /** Last day on which self-service is still allowed ("YYYY-MM-DD"). */
  selfServiceDeadline: string;
  isPast: boolean;
  isCancelled: boolean;
  canCancel: boolean;
  /** Inside the cutoff but not yet past: show contact info instead of a cancel button. */
  canRequestCancellation: boolean;
  movesLeft: number;
  canMove: boolean;
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function managePolicy(reservation: Reservation, today: string = todayInAmsterdam()): ManagePolicy {
  const eventDate = reservation.startsAt.slice(0, 10);
  const daysUntilEvent = daysBetween(today, eventDate);
  const isCancelled = reservation.status === "cancelled";
  const isPast = daysUntilEvent < 0;
  const selfService = !isCancelled && daysUntilEvent >= businessRules.selfServiceCutoffDays;
  const movesLeft = Math.max(0, businessRules.maxSelfServiceMoves - reservation.changeCount);

  return {
    eventDate,
    daysUntilEvent,
    selfServiceDeadline: addDays(eventDate, -businessRules.selfServiceCutoffDays),
    isPast,
    isCancelled,
    canCancel: selfService,
    canRequestCancellation: !isCancelled && !isPast && !selfService,
    movesLeft,
    canMove: selfService && movesLeft > 0,
  };
}

// --- Availability for the move form ------------------------------------------------------------

export interface BusyWindow {
  /** "HH:mm" on the requested day; a window running past midnight is clipped to 24:00. */
  start: string;
  end: string;
}

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Times on `date` when this castle is taken by other reservations (incl. their buffer). */
export async function busyWindows(managed: ManagedReservation, date: string): Promise<BusyWindow[]> {
  if (!dateSchema.safeParse(date).success) return [];
  const dayStart = toLocalTimestamp(date, "00:00");
  const dayEnd = toLocalTimestamp(addDays(date, 1), "00:00");

  const rows = await db
    .select({ startsAt: reservations.startsAt, blockedUntil: reservations.blockedUntil })
    .from(reservations)
    .where(
      and(
        eq(reservations.castleId, managed.castle.id),
        ne(reservations.id, managed.reservation.id),
        ne(reservations.status, "cancelled"),
        lt(reservations.startsAt, dayEnd),
        gt(reservations.blockedUntil, dayStart),
      ),
    )
    .orderBy(reservations.startsAt);

  return rows.map((r) => ({
    start: r.startsAt < dayStart ? "00:00" : r.startsAt.slice(11, 16),
    end: r.blockedUntil >= dayEnd ? "24:00" : r.blockedUntil.slice(11, 16),
  }));
}

// --- Mutations ---------------------------------------------------------------------------------

export type ManageError = "notAllowed" | "invalidDate" | "tooSoon" | "tooFar" | "invalidTime" | "sameSlot" | "taken" | "generic";

export type ManageResult =
  | { ok: true; reservation: Reservation; previous: Reservation }
  | { ok: false; error: ManageError };

export async function cancelReservation(managed: ManagedReservation): Promise<ManageResult> {
  if (!managePolicy(managed.reservation).canCancel) return { ok: false, error: "notAllowed" };

  const [updated] = await db
    .update(reservations)
    .set({ status: "cancelled", cancelledAt: sql`now()` })
    .where(and(eq(reservations.id, managed.reservation.id), ne(reservations.status, "cancelled")))
    .returning();

  return updated ? { ok: true, reservation: updated, previous: managed.reservation } : { ok: false, error: "notAllowed" };
}

export const moveInputSchema = z.object({
  date: dateSchema,
  start: z.string().regex(/^\d{2}:\d{2}$/),
  end: z.string().regex(/^\d{2}:\d{2}$/),
});
export type MoveInput = z.infer<typeof moveInputSchema>;

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** Pure validation of the requested slot against the business rules (no database). */
export function validateMoveSlot(input: MoveInput, current: Reservation, today: string = todayInAmsterdam()): ManageError | null {
  const days = daysBetween(today, input.date);
  if (Number.isNaN(days)) return "invalidDate";
  if (days < businessRules.minDaysAhead) return "tooSoon";
  if (days > businessRules.maxDaysAhead) return "tooFar";

  const start = toMinutes(input.start);
  const end = toMinutes(input.end);
  const step = businessRules.timeStepMinutes;
  if (
    start % step !== 0 ||
    end % step !== 0 ||
    start < toMinutes(businessRules.openingTime) ||
    end > toMinutes(businessRules.closingTime) ||
    end - start < businessRules.minDurationMinutes
  ) {
    return "invalidTime";
  }

  if (toLocalTimestamp(input.date, input.start) === current.startsAt && toLocalTimestamp(input.date, input.end) === current.endsAt) {
    return "sameSlot";
  }
  return null;
}

export async function moveReservation(managed: ManagedReservation, input: MoveInput): Promise<ManageResult> {
  const { reservation, castle } = managed;
  if (!managePolicy(reservation).canMove) return { ok: false, error: "notAllowed" };

  const slotError = validateMoveSlot(input, reservation);
  if (slotError) return { ok: false, error: slotError };

  const startsAt = toLocalTimestamp(input.date, input.start);
  const endsAt = toLocalTimestamp(input.date, input.end);
  const blockedUntil = addMinutes(endsAt, castle.bufferMinutes);

  // Friendly pre-check; the exclusion constraint below is the real guard against races.
  const [clash] = await db
    .select({ id: reservations.id })
    .from(reservations)
    .where(
      and(
        eq(reservations.castleId, castle.id),
        ne(reservations.id, reservation.id),
        ne(reservations.status, "cancelled"),
        lt(reservations.startsAt, blockedUntil),
        gt(reservations.blockedUntil, startsAt),
      ),
    )
    .limit(1);
  if (clash) return { ok: false, error: "taken" };

  try {
    const [updated] = await db
      .update(reservations)
      .set({
        startsAt,
        endsAt,
        blockedUntil,
        // A new date needs SBG's planning again, so a confirmed booking goes back to "requested".
        status: "requested",
        changeCount: sql`${reservations.changeCount} + 1`,
      })
      .where(
        and(
          eq(reservations.id, reservation.id),
          inArray(reservations.status, ["requested", "confirmed"]),
          // Optimistic lock: two tabs cannot both use the last free move.
          eq(reservations.changeCount, reservation.changeCount),
          lt(reservations.changeCount, businessRules.maxSelfServiceMoves),
        ),
      )
      .returning();

    return updated ? { ok: true, reservation: updated, previous: reservation } : { ok: false, error: "notAllowed" };
  } catch (err) {
    if (isOverlapViolation(err)) return { ok: false, error: "taken" };
    throw err;
  }
}

/** Postgres exclusion_violation (23P01) from the `reservations_no_overlap` constraint. */
function isOverlapViolation(err: unknown): boolean {
  for (let e: unknown = err; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const { code, constraint } = e as { code?: string; constraint?: string };
    if (code === "23P01" || constraint === "reservations_no_overlap") return true;
  }
  return false;
}
