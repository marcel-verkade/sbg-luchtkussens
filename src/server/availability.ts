import "server-only";
import { and, gt, inArray, lt, ne } from "drizzle-orm";
import { db } from "@/db/client";
import { reservations } from "@/db/schema";
import { castleAvailability, dayWindow, type BlockedRange, type CastleAvailability, type Slot } from "@/lib/availability";
import type { CastleView } from "@/server/catalogue";

/** All non-cancelled bookings that can touch the slot's day (optionally for some castles only). */
export async function getBlockedRanges(date: string, castleIds?: string[]): Promise<BlockedRange[]> {
  const { from, until } = dayWindow(date);
  return db
    .select({
      castleId: reservations.castleId,
      startsAt: reservations.startsAt,
      endsAt: reservations.endsAt,
      blockedUntil: reservations.blockedUntil,
    })
    .from(reservations)
    .where(
      and(
        ne(reservations.status, "cancelled"),
        lt(reservations.startsAt, until),
        gt(reservations.blockedUntil, from),
        castleIds ? inArray(reservations.castleId, castleIds) : undefined,
      ),
    );
}

export interface CastleWithAvailability {
  castle: CastleView;
  availability: CastleAvailability;
}

/** Availability of every given castle for a slot, with one query for the whole day. */
export async function availabilityFor(catalogue: CastleView[], slot: Slot): Promise<CastleWithAvailability[]> {
  const blocked = await getBlockedRanges(slot.date);
  return catalogue.map((castle) => ({ castle, availability: castleAvailability(castle, slot, blocked) }));
}
