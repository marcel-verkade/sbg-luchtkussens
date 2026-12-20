import "server-only";
import { asc, eq, and } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db/client";
import { castles, type Castle } from "@/db/schema";

/** What the browser needs to show and filter a castle; no internal fields. */
export interface CastleView {
  id: string;
  slug: string;
  name: string;
  category: Castle["category"];
  interactive: boolean;
  description: string;
  lengthM: number;
  widthM: number;
  heightM: number | null;
  spaceLengthM: number;
  spaceWidthM: number;
  minPassageM: number;
  maxUsers: number;
  minAge: number;
  blower: string;
  powerRequirement: string;
  pricePerDayCents: number;
  setupFullCents: number;
  setupAssistedCents: number;
  setupSelfCents: number;
  bufferMinutes: number;
  imageUrl: string;
  sourceUrl: string;
}

export const CATALOGUE_TAG = "castles";

function toView(c: Castle): CastleView {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    category: c.category,
    interactive: c.interactive,
    description: c.description,
    lengthM: c.lengthM,
    widthM: c.widthM,
    heightM: c.heightM,
    spaceLengthM: c.spaceLengthM,
    spaceWidthM: c.spaceWidthM,
    minPassageM: c.minPassageM,
    maxUsers: c.maxUsers,
    minAge: c.minAge,
    blower: c.blower,
    powerRequirement: c.powerRequirement,
    pricePerDayCents: c.pricePerDayCents,
    setupFullCents: c.setupFullCents,
    setupAssistedCents: c.setupAssistedCents,
    setupSelfCents: c.setupSelfCents,
    bufferMinutes: c.bufferMinutes,
    imageUrl: c.imageUrl,
    sourceUrl: c.sourceUrl,
  };
}

/**
 * The active catalogue. It changes rarely (only via the seed / an admin), so it is cached;
 * availability is never cached and is queried per request.
 */
export async function getCatalogue(): Promise<CastleView[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("hours");
  const rows = await db
    .select()
    .from(castles)
    .where(eq(castles.active, true))
    // Category in enum order (bounce, slide, obstacle course, …), then cheapest first.
    .orderBy(asc(castles.category), asc(castles.pricePerDayCents), asc(castles.name));
  return rows.map(toView);
}

export async function getCastleViewBySlug(slug: string): Promise<CastleView | null> {
  const all = await getCatalogue();
  return all.find((c) => c.slug === slug) ?? null;
}

/** Fresh, full row (uncached) for writes and for the email contract. */
export async function getActiveCastleRow(slug: string): Promise<Castle | null> {
  const [row] = await db
    .select()
    .from(castles)
    .where(and(eq(castles.slug, slug), eq(castles.active, true)))
    .limit(1);
  return row ?? null;
}
