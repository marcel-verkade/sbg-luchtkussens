import "server-only";
/**
 * Data access for the employee screens (/beheer). Callers must check the admin session first
 * (`requireAdmin()` in src/app/beheer/_lib/auth.ts): these functions do not.
 *
 * Nothing here is cached: employees must always see the current state of the planning.
 */
import { and, asc, count, countDistinct, desc, eq, gt, gte, ilike, inArray, lt, ne, or, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { castles, reservations, type Castle, type Reservation } from "@/db/schema";
import { addDays } from "@/lib/local-time";
import { priceSummary, type PriceSummary } from "@/lib/pricing";

export type ReservationStatus = Reservation["status"];

/** One reservation as the admin screens show it; no token hash. */
export interface AdminReservation {
  id: string;
  reference: string;
  status: ReservationStatus;
  castleId: string;
  castleName: string;
  startsAt: string;
  endsAt: string;
  blockedUntil: string;
  customerName: string;
  email: string;
  phone: string;
  street: string;
  postcode: string;
  city: string;
  notes: string | null;
  setupOption: Reservation["setupOption"];
  needsGenerator: boolean;
  delivery: boolean;
  changeCount: number;
  createdAt: string;
  cancelledAt: string | null;
}

export interface PlanningCastle {
  id: string;
  name: string;
  category: Castle["category"];
  bufferMinutes: number;
}

const adminColumns = {
  id: reservations.id,
  reference: reservations.reference,
  status: reservations.status,
  castleId: reservations.castleId,
  castleName: castles.name,
  startsAt: reservations.startsAt,
  endsAt: reservations.endsAt,
  blockedUntil: reservations.blockedUntil,
  customerName: reservations.customerName,
  email: reservations.email,
  phone: reservations.phone,
  street: reservations.street,
  postcode: reservations.postcode,
  city: reservations.city,
  notes: reservations.notes,
  setupOption: reservations.setupOption,
  needsGenerator: reservations.needsGenerator,
  delivery: reservations.delivery,
  changeCount: reservations.changeCount,
  createdAt: reservations.createdAt,
  cancelledAt: reservations.cancelledAt,
};

type AdminRow = Omit<AdminReservation, "createdAt" | "cancelledAt"> & { createdAt: Date; cancelledAt: Date | null };

/** Dates become ISO strings so rows can be passed to Client Components as-is. */
function toAdmin(row: AdminRow): AdminReservation {
  return { ...row, createdAt: row.createdAt.toISOString(), cancelledAt: row.cancelledAt?.toISOString() ?? null };
}

function selectReservations() {
  return db.select(adminColumns).from(reservations).innerJoin(castles, eq(castles.id, reservations.castleId));
}

/** Castles in the planning: active ones, plus inactive ones that still have bookings in the range. */
export async function getPlanning(from: string, days: number): Promise<{ castles: PlanningCastle[]; reservations: AdminReservation[] }> {
  const fromTs = `${from} 00:00:00`;
  const untilTs = `${addDays(from, days)} 00:00:00`;
  const [castleRows, rows] = await Promise.all([
    db
      .select({ id: castles.id, name: castles.name, category: castles.category, bufferMinutes: castles.bufferMinutes, active: castles.active })
      .from(castles)
      .orderBy(asc(castles.category), asc(castles.name)),
    selectReservations()
      .where(and(ne(reservations.status, "cancelled"), lt(reservations.startsAt, untilTs), gt(reservations.blockedUntil, fromTs)))
      .orderBy(asc(reservations.startsAt)),
  ]);
  const booked = new Set(rows.map((r) => r.castleId));
  return {
    castles: castleRows
      .filter((c) => c.active || booked.has(c.id))
      .map((c) => ({ id: c.id, name: c.name, category: c.category, bufferMinutes: c.bufferMinutes })),
    reservations: rows.map(toAdmin),
  };
}

export interface ReservationDetail extends AdminReservation {
  castleImageUrl: string;
  bufferMinutes: number;
  price: PriceSummary;
}

export async function getReservationDetail(reference: string): Promise<ReservationDetail | null> {
  const [row] = await db
    .select({
      ...adminColumns,
      castleImageUrl: castles.imageUrl,
      bufferMinutes: castles.bufferMinutes,
      pricePerDayCents: castles.pricePerDayCents,
      setupFullCents: castles.setupFullCents,
      setupAssistedCents: castles.setupAssistedCents,
      setupSelfCents: castles.setupSelfCents,
    })
    .from(reservations)
    .innerJoin(castles, eq(castles.id, reservations.castleId))
    .where(eq(reservations.reference, reference.toUpperCase()))
    .limit(1);
  if (!row) return null;
  const { castleImageUrl, bufferMinutes, pricePerDayCents, setupFullCents, setupAssistedCents, setupSelfCents, ...rest } = row;
  return {
    ...toAdmin(rest),
    castleImageUrl,
    bufferMinutes,
    // Same indication the customer saw; SBG confirms the final price.
    price: priceSummary(
      { pricePerDayCents, setupFullCents, setupAssistedCents, setupSelfCents },
      { setupOption: row.setupOption, needsGenerator: row.needsGenerator },
    ),
  };
}

export interface ReservationFilter {
  status?: ReservationStatus;
  /** Event date range, inclusive. */
  from?: string;
  to?: string;
  /** Reference, customer name or email (partial, case-insensitive). */
  query?: string;
}

export const LIST_LIMIT = 200;

/** Escapes LIKE wildcards so a search for "50%" means the text "50%". */
function likeTerm(query: string): string {
  return `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export async function listReservations(filter: ReservationFilter): Promise<{ rows: AdminReservation[]; limited: boolean }> {
  const conditions: SQL[] = [];
  if (filter.status) conditions.push(eq(reservations.status, filter.status));
  if (filter.from) conditions.push(gte(reservations.startsAt, `${filter.from} 00:00:00`));
  if (filter.to) conditions.push(lt(reservations.startsAt, `${addDays(filter.to, 1)} 00:00:00`));
  const q = filter.query?.trim();
  if (q) {
    const term = likeTerm(q);
    conditions.push(
      or(ilike(reservations.reference, term), ilike(reservations.customerName, term), ilike(reservations.email, term))!,
    );
  }
  const rows = await selectReservations()
    .where(conditions.length ? and(...conditions) : undefined)
    // Soonest event first: that is the order in which requests need an answer.
    .orderBy(asc(reservations.startsAt), desc(reservations.createdAt))
    .limit(LIST_LIMIT + 1);
  return { rows: rows.slice(0, LIST_LIMIT).map(toAdmin), limited: rows.length > LIST_LIMIT };
}

/** Non-cancelled reservations starting on `date` (for the deployment map). */
export async function getReservationsOnDay(date: string): Promise<AdminReservation[]> {
  const rows = await selectReservations()
    .where(
      and(
        ne(reservations.status, "cancelled"),
        gte(reservations.startsAt, `${date} 00:00:00`),
        lt(reservations.startsAt, `${addDays(date, 1)} 00:00:00`),
      ),
    )
    .orderBy(asc(reservations.startsAt));
  return rows.map(toAdmin);
}

export interface AdminKpis {
  reservationsThisWeek: number;
  openRequests: number;
  castlesBookedToday: number;
  activeCastles: number;
}

/** `weekStart` is the Monday of the current week, `today` the current Dutch date. */
export async function getKpis(today: string, weekStart: string): Promise<AdminKpis> {
  const notCancelled = ne(reservations.status, "cancelled");
  const [[week], [open], [booked], [active]] = await Promise.all([
    db
      .select({ n: count() })
      .from(reservations)
      .where(
        and(
          notCancelled,
          gte(reservations.startsAt, `${weekStart} 00:00:00`),
          lt(reservations.startsAt, `${addDays(weekStart, 7)} 00:00:00`),
        ),
      ),
    db
      .select({ n: count() })
      .from(reservations)
      .where(and(eq(reservations.status, "requested"), gte(reservations.endsAt, `${today} 00:00:00`))),
    db
      .select({ n: countDistinct(reservations.castleId) })
      .from(reservations)
      .where(
        and(
          notCancelled,
          lt(reservations.startsAt, `${addDays(today, 1)} 00:00:00`),
          gt(reservations.endsAt, `${today} 00:00:00`),
        ),
      ),
    db.select({ n: count() }).from(castles).where(eq(castles.active, true)),
  ]);
  return {
    reservationsThisWeek: week?.n ?? 0,
    openRequests: open?.n ?? 0,
    castlesBookedToday: booked?.n ?? 0,
    activeCastles: active?.n ?? 0,
  };
}

export type StatusChange = { ok: true; reference: string } | { ok: false; reason: "conflict" };

/** requested → confirmed. The WHERE on the old status makes a double click or a race harmless. */
export async function confirmReservation(id: string): Promise<StatusChange> {
  const [row] = await db
    .update(reservations)
    .set({ status: "confirmed" })
    .where(and(eq(reservations.id, id), eq(reservations.status, "requested")))
    .returning({ reference: reservations.reference });
  return row ? { ok: true, reference: row.reference } : { ok: false, reason: "conflict" };
}

/** requested/confirmed → cancelled. Frees the slot: the overlap constraint ignores cancelled rows. */
export async function cancelReservation(id: string): Promise<StatusChange> {
  const [row] = await db
    .update(reservations)
    .set({ status: "cancelled", cancelledAt: new Date() })
    .where(and(eq(reservations.id, id), inArray(reservations.status, ["requested", "confirmed"])))
    .returning({ reference: reservations.reference });
  return row ? { ok: true, reference: row.reference } : { ok: false, reason: "conflict" };
}

/** Full rows for the email contract (`@/lib/email`), which needs the reservation and its castle. */
export async function getReservationWithCastle(id: string): Promise<{ reservation: Reservation; castle: Castle } | null> {
  const [row] = await db
    .select({ reservation: reservations, castle: castles })
    .from(reservations)
    .innerJoin(castles, eq(castles.id, reservations.castleId))
    .where(eq(reservations.id, id))
    .limit(1);
  return row ?? null;
}
