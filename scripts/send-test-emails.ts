/**
 * Renders the three customer emails with sample data and sends them through the normal
 * pipeline: without RESEND_API_KEY they are printed (dev fallback), with a key they are sent.
 *
 *   npm run email:test -- [to@address]   (defaults to a non-deliverable test address)
 */
import { randomUUID } from "node:crypto";
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const { sendReservationConfirmation, sendReservationMoved, sendReservationCancelled } = await import("@/lib/email");
  const to = process.argv[2] ?? "delivered@resend.dev";
  const castle = {
    id: "00000000-0000-0000-0000-000000000001", slug: "boog", name: "Springkussen Boog", category: "bounce",
    interactive: false, description: "", lengthM: 4, widthM: 4, heightM: 3, spaceLengthM: 5, spaceWidthM: 5,
    minPassageM: 2, maxUsers: 8, minAge: 3, blower: "1x", powerRequirement: "220V – 16A",
    pricePerDayCents: 9500, setupFullCents: 4000, setupAssistedCents: 2000, setupSelfCents: 0, bufferMinutes: 90,
    imageUrl: "https://www.sbgverhuur.nl/wp-content/uploads/2020/02/Luchtkussens_14logo.jpg",
    sourceUrl: "https://www.sbgverhuur.nl/product/boog/", active: true, createdAt: new Date(), updatedAt: new Date(),
  } as const;
  const reservation = {
    // Fresh id per run: the send functions use it in Resend's idempotency key.
    id: randomUUID(), reference: "SBG-PREV1E", castleId: castle.id,
    startsAt: "2027-01-09 13:00:00", endsAt: "2027-01-09 17:00:00", blockedUntil: "2027-01-09 18:30:00",
    customerName: "Sanne Jansen", email: to, phone: "0612345678", street: "Voorbeeldstraat 1", postcode: "2280 AA",
    city: "Rijswijk", notes: "Graag in de achtertuin.", setupOption: "full", needsGenerator: true, delivery: true,
    status: "requested", changeCount: 0, manageTokenHash: "x", cancelledAt: null, createdAt: new Date(), updatedAt: new Date(),
  } as const;
  const base = { reservation: { ...reservation }, castle: { ...castle }, manageToken: "preview-token" };
  console.log("confirmation:", await sendReservationConfirmation(base));
  console.log("moved:", await sendReservationMoved({ ...base, reservation: { ...reservation, changeCount: 1, startsAt: "2027-01-16 10:00:00", endsAt: "2027-01-16 14:00:00" }, previous: reservation }));
  console.log("cancelled:", await sendReservationCancelled({ ...base, reservation: { ...reservation, status: "cancelled" } }));
}

main();
