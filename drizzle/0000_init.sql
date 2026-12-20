CREATE TYPE "public"."castle_category" AS ENUM('bounce', 'slide', 'obstacle_course', 'game', 'sports');--> statement-breakpoint
CREATE TYPE "public"."reservation_status" AS ENUM('requested', 'confirmed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."setup_option" AS ENUM('full', 'assisted', 'self');--> statement-breakpoint
CREATE TABLE "castles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"category" "castle_category" NOT NULL,
	"interactive" boolean DEFAULT false NOT NULL,
	"description" text NOT NULL,
	"length_m" real NOT NULL,
	"width_m" real NOT NULL,
	"height_m" real,
	"space_length_m" real NOT NULL,
	"space_width_m" real NOT NULL,
	"min_passage_m" real NOT NULL,
	"max_users" integer NOT NULL,
	"min_age" integer NOT NULL,
	"blower" text NOT NULL,
	"power_requirement" text NOT NULL,
	"price_per_day_cents" integer NOT NULL,
	"setup_full_cents" integer NOT NULL,
	"setup_assisted_cents" integer NOT NULL,
	"setup_self_cents" integer NOT NULL,
	"buffer_minutes" integer NOT NULL,
	"image_url" text NOT NULL,
	"source_url" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "castles_slug_unique" UNIQUE("slug"),
	CONSTRAINT "castles_buffer_non_negative" CHECK ("castles"."buffer_minutes" >= 0)
);
--> statement-breakpoint
CREATE TABLE "reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"castle_id" uuid NOT NULL,
	"starts_at" timestamp NOT NULL,
	"ends_at" timestamp NOT NULL,
	"blocked_until" timestamp NOT NULL,
	"customer_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"street" text NOT NULL,
	"postcode" text NOT NULL,
	"city" text NOT NULL,
	"notes" text,
	"setup_option" "setup_option" DEFAULT 'full' NOT NULL,
	"needs_generator" boolean DEFAULT false NOT NULL,
	"delivery" boolean DEFAULT true NOT NULL,
	"status" "reservation_status" DEFAULT 'requested' NOT NULL,
	"change_count" integer DEFAULT 0 NOT NULL,
	"manage_token_hash" text NOT NULL,
	"cancelled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservations_reference_unique" UNIQUE("reference"),
	CONSTRAINT "reservations_time_order" CHECK ("reservations"."starts_at" < "reservations"."ends_at" AND "reservations"."ends_at" <= "reservations"."blocked_until")
);
--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_castle_id_castles_id_fk" FOREIGN KEY ("castle_id") REFERENCES "public"."castles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reservations_castle_starts_idx" ON "reservations" USING btree ("castle_id","starts_at");--> statement-breakpoint
CREATE INDEX "reservations_email_idx" ON "reservations" USING btree ("email");