"use server";
/**
 * Creating a reservation request. Order of guards:
 *  1. Zod validation (same schema as the form) incl. the slot business rules;
 *  2. the castle exists and is active;
 *  3. max open requests per email address;
 *  4. availability re-check (friendly message + alternatives);
 *  5. the database exclusion constraint `reservations_no_overlap` — the final guard
 *     for two customers submitting at the same moment.
 * The confirmation email is sent after the response (`after`), and can never fail the request.
 */
import { after } from "next/server";
import { and, count, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { reservations, type Castle } from "@/db/schema";
import { businessRules } from "@/config/business-rules";
import { castleAvailability, isSlotFree, type Slot } from "@/lib/availability";
import { buildManageUrl, sendReservationConfirmation } from "@/lib/email";
import { addMinutes, toLocalTimestamp, todayInAmsterdam } from "@/lib/local-time";
import { priceSummary } from "@/lib/pricing";
import { generateManageToken, generateReference, hashToken } from "@/lib/reservation-codes";
import {
  fieldErrors,
  reservationFormSchema,
  type ReservationActionState,
  type ReservationRequest,
} from "@/lib/reservation-form";
import { getBlockedRanges } from "@/server/availability";
import { getActiveCastleRow, getCatalogue } from "@/server/catalogue";

const OVERLAP_CONSTRAINT = "reservations_no_overlap";
const PG_EXCLUSION_VIOLATION = "23P01";
const PG_UNIQUE_VIOLATION = "23505";

/** Postgres error details, wherever the driver/ORM nested them. */
function pgError(err: unknown): { code?: string; constraint?: string } | null {
  let current: unknown = err;
  for (let depth = 0; current && depth < 5; depth++) {
    const e = current as { code?: unknown; constraint?: unknown; cause?: unknown };
    if (typeof e.code === "string" && /^[0-9A-Z]{5}$/.test(e.code)) {
      return { code: e.code, constraint: typeof e.constraint === "string" ? e.constraint : undefined };
    }
    current = e.cause;
  }
  return null;
}

function isOverlapError(err: unknown): boolean {
  const pg = pgError(err);
  return pg?.code === PG_EXCLUSION_VIOLATION || pg?.constraint === OVERLAP_CONSTRAINT;
}

function isReferenceCollision(err: unknown): boolean {
  const pg = pgError(err);
  return pg?.code === PG_UNIQUE_VIOLATION && (pg.constraint ?? "").includes("reference");
}

async function openReservationCount(email: string): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(reservations)
    .where(
      and(
        eq(reservations.email, email),
        inArray(reservations.status, ["requested", "confirmed"]),
        gte(reservations.endsAt, `${todayInAmsterdam()} 00:00:00`),
      ),
    );
  return row?.n ?? 0;
}

/** What to offer when the requested castle turns out to be taken. */
async function alternativesFor(castle: Castle, slot: Slot): Promise<Extract<ReservationActionState, { status: "taken" }>> {
  const [catalogue, blocked] = await Promise.all([getCatalogue(), getBlockedRanges(slot.date)]);
  const own = castleAvailability(castle, slot, blocked);
  const otherCastles = catalogue
    .filter((c) => c.id !== castle.id && isSlotFree(slot, c.bufferMinutes, blocked.filter((b) => b.castleId === c.id)))
    // Same kind of castle first, then closest in price.
    .sort(
      (a, b) =>
        Number(b.category === castle.category) - Number(a.category === castle.category) ||
        Math.abs(a.pricePerDayCents - castle.pricePerDayCents) - Math.abs(b.pricePerDayCents - castle.pricePerDayCents),
    )
    .slice(0, 3)
    .map((c) => ({ slug: c.slug, name: c.name }));
  return { status: "taken", suggestion: own.status === "taken" ? own.suggestion : null, otherCastles };
}

async function insertReservation(castle: Castle, request: ReservationRequest, manageToken: string) {
  const endsAt = toLocalTimestamp(request.date, request.end);
  const values = {
    castleId: castle.id,
    startsAt: toLocalTimestamp(request.date, request.start),
    endsAt,
    blockedUntil: addMinutes(endsAt, castle.bufferMinutes),
    customerName: request.customerName,
    email: request.email,
    phone: request.phone,
    street: request.street,
    postcode: request.postcode,
    city: request.city,
    notes: request.notes ?? null,
    setupOption: request.setupOption,
    needsGenerator: request.needsGenerator,
    delivery: request.delivery,
    manageTokenHash: hashToken(manageToken),
  };
  // A random reference can (very rarely) collide with an existing one: retry with a new one.
  for (let attempt = 0; ; attempt++) {
    try {
      const [row] = await db.insert(reservations).values({ ...values, reference: generateReference() }).returning();
      return row;
    } catch (err) {
      if (attempt < 2 && isReferenceCollision(err)) continue;
      throw err;
    }
  }
}

export async function createReservation(
  _previous: ReservationActionState,
  formData: FormData,
): Promise<ReservationActionState> {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get("website")) return { status: "error" };

  const parsed = reservationFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "invalid", errors: fieldErrors(parsed.error) };
  const request = parsed.data;
  const slot: Slot = { date: request.date, start: request.start, end: request.end };

  try {
    const castle = await getActiveCastleRow(request.castleSlug);
    if (!castle) return { status: "unknownCastle" };

    if ((await openReservationCount(request.email)) >= businessRules.maxOpenReservationsPerEmail) {
      return { status: "limit" };
    }

    const blocked = await getBlockedRanges(slot.date, [castle.id]);
    if (!isSlotFree(slot, castle.bufferMinutes, blocked)) return await alternativesFor(castle, slot);

    const manageToken = generateManageToken();
    let reservation;
    try {
      reservation = await insertReservation(castle, request, manageToken);
    } catch (err) {
      // Someone else booked the same castle between our check and our insert.
      if (isOverlapError(err)) return await alternativesFor(castle, slot);
      throw err;
    }

    // Runs after the response is sent; the email module itself never throws.
    after(() => sendReservationConfirmation({ reservation, castle, manageToken }));

    return {
      status: "success",
      confirmation: {
        reference: reservation.reference,
        castleName: castle.name,
        castleImageUrl: castle.imageUrl,
        date: request.date,
        start: request.start,
        end: request.end,
        email: request.email,
        delivery: request.delivery,
        setupOption: request.setupOption,
        needsGenerator: request.needsGenerator,
        price: priceSummary(castle, request),
        manageUrl: buildManageUrl(reservation.reference, manageToken),
      },
    };
  } catch (err) {
    console.error("[reservations] create failed", err);
    return { status: "error" };
  }
}
