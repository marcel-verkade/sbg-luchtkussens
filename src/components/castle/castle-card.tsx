import Link from "next/link";
import { ArrowRight, CalendarClock, CheckCircle2, ExternalLink, Sparkles, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CastlePhoto } from "@/components/castle/castle-photo";
import { CastleSpecs } from "@/components/castle/castle-specs";
import { nl } from "@/i18n/nl";
import { slotSearchParams, type CastleAvailability, type Slot } from "@/lib/availability";
import { formatEuro } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { CastleView } from "@/server/catalogue";

export function reserveHref(slug: string, slot: Slot): string {
  return `/reserveren/${slug}?${slotSearchParams(slot)}`;
}

export function CastleCard({
  castle,
  availability,
  slot,
  priority = false,
}: {
  castle: CastleView;
  availability: CastleAvailability;
  slot: Slot;
  priority?: boolean;
}) {
  const free = availability.status === "free";

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow",
        free ? "hover:shadow-md" : "bg-muted/40",
      )}
    >
      <div className="relative">
        <CastlePhoto
          src={castle.imageUrl}
          name={castle.name}
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn(!free && "opacity-50 grayscale")}
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge className="bg-white/95 text-brand-navy shadow-sm">{nl.categories[castle.category]}</Badge>
          {castle.interactive && (
            <Badge className="bg-brand-navy/90 text-white shadow-sm">
              <Sparkles aria-hidden="true" />
              {nl.castle.interactive}
            </Badge>
          )}
        </div>
        <div className="absolute top-3 right-3">
          {free ? (
            <Badge className="bg-brand-green-strong text-white shadow-sm">
              <CheckCircle2 aria-hidden="true" />
              {nl.castle.free}
            </Badge>
          ) : (
            <Badge className="bg-white/95 text-destructive shadow-sm">
              <XCircle aria-hidden="true" />
              {nl.castle.taken}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div>
          <h3 className={cn("font-semibold leading-snug", !free && "text-muted-foreground")}>{castle.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{castle.description}</p>
        </div>

        <CastleSpecs castle={castle} />

        {availability.status === "taken" && (
          <div className="rounded-lg border border-dashed bg-background p-3 text-sm">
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
        )}

        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-4">
          <div>
            <p className={cn("text-xl font-semibold tabular-nums", !free && "text-muted-foreground")}>
              {formatEuro(castle.pricePerDayCents)}
            </p>
            <p className="text-xs text-muted-foreground">{nl.castle.perDay}</p>
          </div>
          {free ? (
            <Button asChild variant="brand" size="lg" className="h-10 px-4">
              <Link href={reserveHref(castle.slug, slot)}>
                {nl.castle.reserve}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          ) : availability.suggestion ? (
            <Button asChild variant="outline" size="lg" className="h-10 px-3">
              <Link href={reserveHref(castle.slug, availability.suggestion)}>
                {nl.castle.reserveSuggestion(availability.suggestion.start, availability.suggestion.end)}
              </Link>
            </Button>
          ) : null}
        </div>

        <a
          href={castle.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="-mt-2 inline-flex items-center gap-1 self-start text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {nl.castle.moreInfo}
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
