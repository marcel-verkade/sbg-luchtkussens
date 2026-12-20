"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { SetupOption } from "@/lib/pricing";

/** What the customer types in the reservation form. */
export interface Values {
  customerName: string;
  email: string;
  phone: string;
  street: string;
  postcode: string;
  city: string;
  setupOption: SetupOption;
  needsGenerator: boolean;
  delivery: boolean;
  notes: string;
}

export const INITIAL_VALUES: Values = {
  customerName: "",
  email: "",
  phone: "",
  street: "",
  postcode: "",
  city: "",
  setupOption: "full",
  needsGenerator: false,
  delivery: true,
  notes: "",
};

/**
 * Draft of the typed details, kept in sessionStorage (this tab only) so a customer who switches
 * to an alternative castle or time does not have to type everything again. Cleared on success.
 */
export const DRAFT_KEY = "sbg-reservation-draft";
const noSubscribe = () => () => {};

export function useStoredDraft(): Values | null {
  const raw = useSyncExternalStore(
    noSubscribe,
    () => sessionStorage.getItem(DRAFT_KEY),
    () => null,
  );
  return useMemo(() => {
    if (!raw) return null;
    try {
      return { ...INITIAL_VALUES, ...(JSON.parse(raw) as Partial<Values>) };
    } catch {
      return null;
    }
  }, [raw]);
}

export function clearReservationDraft() {
  sessionStorage.removeItem(DRAFT_KEY);
}
