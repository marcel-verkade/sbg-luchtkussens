/**
 * Early warning when an event address is outside SBG's delivery radius.
 *
 * Uses PDOK Locatieserver (the Dutch government's free geocoder, no API key, CORS-enabled)
 * to turn a postcode into coordinates, then a straight-line distance to the depot.
 * Advisory only: a failed lookup never blocks the form, and SBG decides in the end.
 */
import { businessRules } from "@/config/business-rules";

export interface PostcodeLookup {
  city: string;
  distanceKm: number;
  withinRadius: boolean;
}

const PDOK_URL = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free";

/** Great-circle distance in km. */
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** "2288 ja" → "2288JA" (PDOK's format). */
export function compactPostcode(postcode: string): string {
  return postcode.replace(/\s+/g, "").toUpperCase();
}

/** Looks up a Dutch postcode; null when unknown or when the service is unreachable. */
export async function lookupPostcode(postcode: string, signal?: AbortSignal): Promise<PostcodeLookup | null> {
  const pc = compactPostcode(postcode);
  if (!/^[1-9]\d{3}[A-Z]{2}$/.test(pc)) return null;
  try {
    const url = `${PDOK_URL}?${new URLSearchParams({ q: pc, fq: "type:postcode", rows: "1", fl: "woonplaatsnaam,centroide_ll" })}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = (await res.json()) as { response?: { docs?: { woonplaatsnaam?: string; centroide_ll?: string }[] } };
    const doc = data.response?.docs?.[0];
    const match = doc?.centroide_ll?.match(/POINT\(([-\d.]+) ([-\d.]+)\)/);
    if (!doc || !match) return null;
    const distanceKm = haversineKm({ lat: Number(match[2]), lng: Number(match[1]) }, businessRules.depot);
    return {
      city: doc.woonplaatsnaam ?? "",
      distanceKm,
      withinRadius: distanceKm <= businessRules.deliveryRadiusKm,
    };
  } catch {
    return null;
  }
}
