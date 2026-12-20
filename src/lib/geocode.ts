import "server-only";
/**
 * Event address → map coordinates, via PDOK Locatieserver (Dutch government geocoder, free, no key).
 *
 * PDOK's free search always returns *something* (it is fuzzy), so every result is checked
 * against the input before it is trusted. Lookups fall back from precise to coarse:
 *   1. the address itself (street + postcode must match),
 *   2. the postcode (its town must match the given city),
 *   3. the town centre.
 * Results are cached on the server for a week. Only the address is part of the cache key,
 * never a customer name. A failed or slow lookup returns null; the map then lists the address instead.
 */
import { cacheLife } from "next/cache";
import { businessRules } from "@/config/business-rules";
import { compactPostcode } from "@/lib/delivery-distance";

const PDOK_URL = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free";
const TIMEOUT_MS = 4000;

export type GeocodePrecision = "address" | "postcode" | "city";

export interface GeocodeResult {
  lat: number;
  lng: number;
  precision: GeocodePrecision;
}

export interface AddressInput {
  street: string;
  postcode: string;
  city: string;
}

interface PdokDoc {
  centroide_ll?: string;
  postcode?: string;
  straatnaam?: string;
  woonplaatsnaam?: string;
}

/** Everyday names → official BAG town names, as PDOK uses them. */
const TOWN_ALIASES: Record<string, string> = {
  "den haag": "'s-gravenhage",
  "the hague": "'s-gravenhage",
  "den bosch": "'s-hertogenbosch",
};

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const townKey = (s: string) => TOWN_ALIASES[normalize(s)] ?? normalize(s);

function point(doc: PdokDoc | undefined): { lat: number; lng: number } | null {
  const match = doc?.centroide_ll?.match(/POINT\(([-\d.]+) ([-\d.]+)\)/);
  return match ? { lat: Number(match[2]), lng: Number(match[1]) } : null;
}

/** Throws on network/HTTP errors, so a temporary failure is never cached. */
async function search(q: string, type: "adres" | "postcode" | "woonplaats"): Promise<PdokDoc | undefined> {
  const params = new URLSearchParams({
    q,
    fq: `type:${type}`,
    rows: "1",
    fl: "centroide_ll,postcode,straatnaam,woonplaatsnaam",
    // Prefer matches near the depot: there is a Den Hoorn near Delft and one on Texel.
    lat: String(businessRules.depot.lat),
    lon: String(businessRules.depot.lng),
  });
  const res = await fetch(`${PDOK_URL}?${params}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`PDOK ${res.status}`);
  const data = (await res.json()) as { response?: { docs?: PdokDoc[] } };
  return data.response?.docs?.[0];
}

async function geocodeUncached(street: string, postcode: string, city: string): Promise<GeocodeResult | null> {
  const pc = compactPostcode(postcode);
  const validPostcode = /^[1-9]\d{3}[A-Z]{2}$/.test(pc);
  const cityKey = townKey(city);

  if (validPostcode && street) {
    const doc = await search(`${street} ${pc} ${city}`, "adres");
    const p = point(doc);
    if (p && doc?.postcode === pc && doc.straatnaam && normalize(street).startsWith(normalize(doc.straatnaam))) {
      return { ...p, precision: "address" };
    }
  }
  if (validPostcode) {
    const doc = await search(pc, "postcode");
    const p = point(doc);
    if (p && doc?.postcode === pc && (!cityKey || townKey(doc.woonplaatsnaam ?? "") === cityKey)) {
      return { ...p, precision: "postcode" };
    }
  }
  if (cityKey) {
    const doc = await search(cityKey, "woonplaats");
    const p = point(doc);
    if (p && townKey(doc?.woonplaatsnaam ?? "") === cityKey) return { ...p, precision: "city" };
  }
  return null;
}

async function geocodeCached(street: string, postcode: string, city: string): Promise<GeocodeResult | null> {
  "use cache";
  cacheLife("weeks");
  return geocodeUncached(street, postcode, city);
}

/** Never throws: null when the address cannot be placed or PDOK is unreachable. */
export async function geocodeAddress(address: AddressInput): Promise<GeocodeResult | null> {
  try {
    return await geocodeCached(address.street.trim(), compactPostcode(address.postcode), address.city.trim());
  } catch (err) {
    console.warn("[geocode] lookup failed", err instanceof Error ? err.message : err);
    return null;
  }
}
