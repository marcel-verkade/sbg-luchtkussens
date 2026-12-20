"use client";

import { createContext, use, useTransition } from "react";
import { useRouter } from "next/navigation";
import { slotSearchParams, type Slot } from "@/lib/availability";

interface SlotNavigation {
  /** True while the availability for a newly chosen slot is loading. */
  pending: boolean;
  goToSlot: (slot: Slot) => void;
}

const SlotNavigationContext = createContext<SlotNavigation | null>(null);

/**
 * The chosen slot lives in the URL (?datum=…&van=…&tot=…), so results are shareable and survive
 * a reload. This provider lets the picker and the result list share one transition:
 * the list stays visible (dimmed) while the server renders availability for the new slot.
 */
export function SlotNavigationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const goToSlot = (slot: Slot) => {
    startTransition(() => router.replace(`/?${slotSearchParams(slot)}`, { scroll: false }));
  };

  return <SlotNavigationContext value={{ pending, goToSlot }}>{children}</SlotNavigationContext>;
}

export function useSlotNavigation(): SlotNavigation {
  const ctx = use(SlotNavigationContext);
  if (!ctx) throw new Error("useSlotNavigation must be used inside <SlotNavigationProvider>");
  return ctx;
}
