import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/*
 * Times are stored as `timestamp without time zone` holding Dutch wall-clock time
 * (Europe/Amsterdam). An event "from 13:00 to 17:00" is a local fact; no conversion needed.
 */

export const castleCategory = pgEnum("castle_category", [
  "bounce",
  "slide",
  "obstacle_course",
  "game",
  "sports",
]);

export const reservationStatus = pgEnum("reservation_status", [
  "requested",
  "confirmed",
  "cancelled",
]);

export const setupOption = pgEnum("setup_option", ["full", "assisted", "self"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const castles = pgTable(
  "castles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: castleCategory("category").notNull(),
    interactive: boolean("interactive").notNull().default(false),
    description: text("description").notNull(),

    lengthM: real("length_m").notNull(),
    widthM: real("width_m").notNull(),
    heightM: real("height_m"),
    spaceLengthM: real("space_length_m").notNull(),
    spaceWidthM: real("space_width_m").notNull(),
    minPassageM: real("min_passage_m").notNull(),

    maxUsers: integer("max_users").notNull(),
    minAge: integer("min_age").notNull(),
    blower: text("blower").notNull(),
    powerRequirement: text("power_requirement").notNull(),

    // Money in euro cents, excl. VAT.
    pricePerDayCents: integer("price_per_day_cents").notNull(),
    setupFullCents: integer("setup_full_cents").notNull(),
    setupAssistedCents: integer("setup_assisted_cents").notNull(),
    setupSelfCents: integer("setup_self_cents").notNull(),

    /** Minutes the castle stays blocked after an event (teardown, travel, next setup). */
    bufferMinutes: integer("buffer_minutes").notNull(),

    imageUrl: text("image_url").notNull(),
    sourceUrl: text("source_url").notNull(),
    active: boolean("active").notNull().default(true),
    ...timestamps,
  },
  (t) => [check("castles_buffer_non_negative", sql`${t.bufferMinutes} >= 0`)],
);

export const reservations = pgTable(
  "reservations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Human-friendly, non-guessable code shown to the customer, e.g. "SBG-K7Q2M9". */
    reference: text("reference").notNull().unique(),
    castleId: uuid("castle_id")
      .notNull()
      .references(() => castles.id, { onDelete: "restrict" }),

    startsAt: timestamp("starts_at", { mode: "string" }).notNull(),
    endsAt: timestamp("ends_at", { mode: "string" }).notNull(),
    /**
     * endsAt + the castle's buffer, computed by the app at booking time.
     * The overlap constraint (see migration) works on [startsAt, blockedUntil).
     */
    blockedUntil: timestamp("blocked_until", { mode: "string" }).notNull(),

    customerName: text("customer_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    street: text("street").notNull(),
    postcode: text("postcode").notNull(),
    city: text("city").notNull(),
    notes: text("notes"),

    setupOption: setupOption("setup_option").notNull().default("full"),
    needsGenerator: boolean("needs_generator").notNull().default(false),
    delivery: boolean("delivery").notNull().default(true),

    status: reservationStatus("status").notNull().default("requested"),
    changeCount: integer("change_count").notNull().default(0),
    /** SHA-256 of the manage-link token; the token itself is only in the email. */
    manageTokenHash: text("manage_token_hash").notNull(),

    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    check("reservations_time_order", sql`${t.startsAt} < ${t.endsAt} AND ${t.endsAt} <= ${t.blockedUntil}`),
    index("reservations_castle_starts_idx").on(t.castleId, t.startsAt),
    index("reservations_email_idx").on(t.email),
  ],
);

export type Castle = typeof castles.$inferSelect;
export type NewCastle = typeof castles.$inferInsert;
export type Reservation = typeof reservations.$inferSelect;
export type NewReservation = typeof reservations.$inferInsert;
