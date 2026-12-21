import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { nl } from "@/i18n/nl";
import { slotSearchParams, type CastleAvailability, type Slot } from "@/lib/availability";
import { cn } from "@/lib/utils";

export function reserveHref(slug: string, slot: Slot): string {
  return `/reserveren/${slug}?${slotSearchParams(slot)}`;
}

/** For a taken castle: when it is booked and the nearest free slot (shared by the card and the detail view). */
export function TakenNote({ availability, className }: { availability: CastleAvailability; className?: string }) {
  if (availability.status !== "taken") return null;
  return (
    <div className={cn("rounded-lg border border-dashed bg-background p-3 text-sm", className)}>
      {availability.busy.length > 0 && (
        <p className="text-muted-foreground">
          {nl.castle.busy(availability.busy.map((b) => `${b.start}–${b.end}`).join(", "))}
        </p>
      )}
      {availability.suggestion ? (
        <p className="mt-1 flex items-center gap-1.5 font-medium text-brand-green-strong">
          <CalendarClock className="size-4" aria-hidden="true" />
          {nl.castle.suggestion(availability.suggestion.start, availability.suggestion.end)}
        </p>
      ) : (
        <p className="mt-1 font-medium">{nl.castle.dayFull}</p>
      )}
    </div>
  );
}

/**
 * "Reserveren" for a free castle, "Reserveer 18:00–22:00" for a taken one with a free alternative,
 * nothing when the day is full.
 */
export function ReserveAction({
  slug,
  availability,
  slot,
  className,
}: {
  slug: string;
  availability: CastleAvailability;
  slot: Slot;
  className?: string;
}) {
  if (availability.status === "free") {
    return (
      <Button asChild variant="brand" size="lg" className={cn("h-10 px-4", className)}>
        <Link href={reserveHref(slug, slot)}>
          {nl.castle.reserve}
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Link>
      </Button>
    );
  }
  if (!availability.suggestion) return null;
  return (
    <Button asChild variant="outline" size="lg" className={cn("h-10 px-3", className)}>
      <Link href={reserveHref(slug, availability.suggestion)}>
        <CalendarClock data-icon="inline-start" aria-hidden="true" />
        <span className="tabular-nums">
          {nl.castle.reserveSuggestion(availability.suggestion.start, availability.suggestion.end)}
        </span>
      </Link>
    </Button>
  );
}
