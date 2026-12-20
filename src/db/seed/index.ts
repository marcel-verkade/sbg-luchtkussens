/**
 * Seeds the database: upserts the SBG catalogue and replaces the sample reservations.
 * Safe to run repeatedly. Real reservations (non-@example.com) are never touched.
 *
 *   npm run db:seed
 */
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  // Imported after dotenv so DATABASE_URL is set when the client is created.
  const { db } = await import("../client");
  const { castles: castlesTable, reservations } = await import("../schema");
  const { castles } = await import("./castles");
  const { sampleReservations, sampleDate, SAMPLE_EMAIL_DOMAIN } = await import("./reservations");
  const { addMinutes, toLocalTimestamp, todayInAmsterdam } = await import("@/lib/local-time");
  const { generateManageToken, generateReference, hashToken } = await import("@/lib/reservation-codes");
  const { like, sql } = await import("drizzle-orm");

  // 1. Catalogue: insert or update by slug.
  for (const castle of castles) {
    await db
      .insert(castlesTable)
      .values(castle)
      .onConflictDoUpdate({ target: castlesTable.slug, set: { ...castle, updatedAt: sql`now()` } });
  }
  console.log(`✓ ${castles.length} castles upserted`);

  // 2. Sample reservations: remove old ones, insert fresh ones relative to today.
  await db.delete(reservations).where(like(reservations.email, `%@${SAMPLE_EMAIL_DOMAIN}`));

  const rows = await db.select({ id: castlesTable.id, slug: castlesTable.slug, buffer: castlesTable.bufferMinutes }).from(castlesTable);
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const today = todayInAmsterdam();

  for (const [i, r] of sampleReservations.entries()) {
    const castle = bySlug.get(r.castleSlug);
    if (!castle) throw new Error(`Unknown castle slug in sample reservations: ${r.castleSlug}`);
    const date = sampleDate(r.dayOffset, today);
    const endsAt = toLocalTimestamp(date, r.end);

    await db.insert(reservations).values({
      reference: generateReference(),
      castleId: castle.id,
      startsAt: toLocalTimestamp(date, r.start),
      endsAt,
      blockedUntil: addMinutes(endsAt, castle.buffer),
      customerName: r.customerName,
      email: `demo${i + 1}@${SAMPLE_EMAIL_DOMAIN}`,
      phone: "0612345678",
      street: "Voorbeeldstraat 1",
      postcode: "2280 AA",
      city: r.city,
      status: r.status,
      manageTokenHash: hashToken(generateManageToken()),
    });
  }
  console.log(`✓ ${sampleReservations.length} sample reservations (from ${sampleDate(0, today)})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
