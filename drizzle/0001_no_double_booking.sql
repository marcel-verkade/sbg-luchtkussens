-- The database itself refuses a double booking, even when two customers submit at the same moment.
-- Two active reservations of the same castle may not overlap on [starts_at, blocked_until),
-- where blocked_until = ends_at + the castle's setup/teardown buffer.
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE "reservations"
  ADD CONSTRAINT "reservations_no_overlap"
  EXCLUDE USING gist (
    "castle_id" WITH =,
    tsrange("starts_at", "blocked_until", '[)') WITH &&
  )
  WHERE ("status" <> 'cancelled');
