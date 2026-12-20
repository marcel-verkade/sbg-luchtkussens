import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { castleAvailability, isSlotFree, slotIssue, suggestSlot, type BlockedRange } from "./availability";
import { fitsSpace } from "../components/booking/castle-filters";
import { priceSummary } from "./pricing";

const TODAY = "2026-12-20";
const DATE = "2026-12-26";

/** A booking 13:00–18:00 with a 60-minute buffer: blocked until 19:00. */
const booked: BlockedRange[] = [
  { castleId: "a", startsAt: `${DATE} 13:00:00`, endsAt: `${DATE} 18:00:00`, blockedUntil: `${DATE} 19:00:00` },
];

describe("slotIssue", () => {
  it("accepts a valid slot", () => assert.equal(slotIssue({ date: DATE, start: "12:00", end: "17:00" }, TODAY), null));
  it("rejects today", () => assert.equal(slotIssue({ date: TODAY, start: "12:00", end: "17:00" }, TODAY), "dateRange"));
  it("rejects too short", () => assert.equal(slotIssue({ date: DATE, start: "12:00", end: "13:30" }, TODAY), "minDuration"));
  it("rejects off-step times", () => assert.equal(slotIssue({ date: DATE, start: "12:15", end: "17:00" }, TODAY), "time"));
  it("rejects outside opening hours", () =>
    assert.equal(slotIssue({ date: DATE, start: "07:00", end: "12:00" }, TODAY), "openingHours"));
  it("rejects end before start", () => assert.equal(slotIssue({ date: DATE, start: "17:00", end: "12:00" }, TODAY), "order"));
});

describe("isSlotFree", () => {
  it("is taken when the event overlaps", () => assert.equal(isSlotFree({ date: DATE, start: "15:00", end: "17:00" }, 60, booked), false));
  it("is taken when our buffer runs into the next booking", () =>
    // 10:00–12:30 + 60 min buffer = blocked until 13:30, overlapping the 13:00 start.
    assert.equal(isSlotFree({ date: DATE, start: "10:00", end: "12:30" }, 60, booked), false));
  it("is free when our buffer ends exactly at the next start", () =>
    assert.equal(isSlotFree({ date: DATE, start: "10:00", end: "12:00" }, 60, booked), true));
  it("is free right after the other booking's buffer", () =>
    assert.equal(isSlotFree({ date: DATE, start: "19:00", end: "21:00" }, 60, booked), true));
  it("is taken inside the other booking's buffer", () =>
    assert.equal(isSlotFree({ date: DATE, start: "18:30", end: "21:00" }, 60, booked), false));
});

describe("suggestSlot", () => {
  it("offers the nearest same-length slot, buffer included", () =>
    assert.deepEqual(suggestSlot({ date: DATE, start: "14:00", end: "16:00" }, 60, booked), { date: DATE, start: "10:00", end: "12:00" }));
  it("falls back to the longest shorter window when the length does not fit", () =>
    // 6 hours fits nowhere around 13:00–19:00; the longest free windows are 08:00–12:00 and 19:00–22:00 → 4h wins.
    assert.deepEqual(suggestSlot({ date: DATE, start: "12:00", end: "18:00" }, 60, booked), { date: DATE, start: "08:00", end: "12:00" }));
});

describe("castleAvailability", () => {
  it("lists busy times and a suggestion when taken", () => {
    const result = castleAvailability({ id: "a", bufferMinutes: 60 }, { date: DATE, start: "14:00", end: "16:00" }, booked);
    assert.equal(result.status, "taken");
    if (result.status === "taken") assert.deepEqual(result.busy, [{ start: "13:00", end: "18:00" }]);
  });
  it("ignores other castles' bookings", () =>
    assert.equal(castleAvailability({ id: "b", bufferMinutes: 60 }, { date: DATE, start: "14:00", end: "16:00" }, booked).status, "free"));
});

describe("fitsSpace", () => {
  const castle = { spaceLengthM: 7, spaceWidthM: 6 };
  it("fits in either orientation", () => assert.equal(fitsSpace(castle, 6, 7), true));
  it("does not fit when one side is too short", () => assert.equal(fitsSpace(castle, 8, 5), false));
});

describe("priceSummary", () => {
  it("adds setup, generator and 21% VAT", () => {
    const price = priceSummary(
      { pricePerDayCents: 10000, setupFullCents: 4000, setupAssistedCents: 2000, setupSelfCents: 0 },
      { setupOption: "assisted", needsGenerator: true },
    );
    assert.equal(price.subtotalCents, 20000);
    assert.equal(price.vatCents, 4200);
    assert.equal(price.totalCents, 24200);
  });
});
