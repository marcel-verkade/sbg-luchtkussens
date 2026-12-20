import type { CastleView } from "@/server/catalogue";

export interface CastleFilters {
  category: CastleView["category"] | null;
  /** Age of the youngest child; castles with a higher minimum age are hidden. */
  youngestAge: number | null;
  /** Children who should be able to play at the same time. */
  children: number | null;
  /** Free space at the location in metres, as typed (e.g. "7,5"). */
  spaceLength: string;
  spaceWidth: string;
  onlyFree: boolean;
}

export const EMPTY_FILTERS: CastleFilters = {
  category: null,
  youngestAge: null,
  children: null,
  spaceLength: "",
  spaceWidth: "",
  onlyFree: false,
};

export const AGE_OPTIONS = [2, 4, 6, 8, 10, 12] as const;
export const CHILDREN_OPTIONS = [2, 4, 6, 8, 10, 12] as const;

/** "7,5" → 7.5; empty or invalid → null. */
export function parseMetres(value: string): number | null {
  const n = Number(value.replace(",", ".").trim());
  return value.trim() && Number.isFinite(n) && n > 0 ? n : null;
}

/** The castle's required free space fits the customer's space, in either orientation. */
export function fitsSpace(castle: Pick<CastleView, "spaceLengthM" | "spaceWidthM">, length: number, width: number): boolean {
  const [needLong, needShort] = [castle.spaceLengthM, castle.spaceWidthM].sort((a, b) => b - a);
  const [haveLong, haveShort] = [length, width].sort((a, b) => b - a);
  return needLong <= haveLong && needShort <= haveShort;
}

export function matchesFilters(castle: CastleView, filters: CastleFilters): boolean {
  if (filters.category && castle.category !== filters.category) return false;
  if (filters.youngestAge !== null && castle.minAge > filters.youngestAge) return false;
  if (filters.children !== null && castle.maxUsers < filters.children) return false;
  const length = parseMetres(filters.spaceLength);
  const width = parseMetres(filters.spaceWidth);
  if (length && width && !fitsSpace(castle, length, width)) return false;
  return true;
}

export function activeFilterCount(filters: CastleFilters): number {
  return [
    filters.category,
    filters.youngestAge,
    filters.children,
    parseMetres(filters.spaceLength) && parseMetres(filters.spaceWidth) ? 1 : null,
    filters.onlyFree || null,
  ].filter((v) => v !== null && v !== undefined).length;
}
