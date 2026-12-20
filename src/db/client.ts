import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set. Run `vercel env pull .env.local` or add it to .env.local.");
}

/** Shared Drizzle client over Neon's HTTP driver (works in serverless functions). */
export const db = drizzle(url, { schema });
