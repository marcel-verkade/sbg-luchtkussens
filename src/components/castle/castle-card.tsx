"use client";

import { CheckCircle2, Info, Sparkles, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CastlePhoto } from "@/components/castle/castle-photo";
import { CastleSpecs } from "@/components/castle/castle-specs";
import { ReserveAction, TakenNote } from "@/components/castle/castle-availability";
import { nl } from "@/i18n/nl";
import type { CastleAvailability, Slot } from "@/lib/availability";
import { formatEuro } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import type { CastleView } from "@/server/catalogue";

/** Plain left clicks open the panel in place; ctrl/cmd/shift/middle clicks follow the href (new tab). */
function isPlainClick(e: React.MouseEvent) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/**
 * The whole card opens the detail view: the castle name is a link stretched over the card
 * (`after:inset-0`), so photo, text and empty space are clickable with one tab stop and one accessible
 * name. The reserve button and the "Meer info" link sit above that layer (`relative z-10`), so clicking
 * them does only what they say.
 */
export function CastleCard({
  castle,
  availability,
  slot,
  detailHref,
  onOpenDetail,
  priority = false,
}: {
  castle: CastleView;
  availability: CastleAvailability;
  slot: Slot;
  detailHref: string;
  onOpenDetail: (slug: string) => void;
  priority?: boolean;
}) {
  const free = availability.status === "free";
  const openDetail = (e: React.MouseEvent) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    onOpenDetail(castle.slug);
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md",
        !free && "bg-muted/40",
        "has-[[data-detail-link]:focus-visible]:ring-3 has-[[data-detail-link]:focus-visible]:ring-ring/60",
      )}
    >
      <div className="relative">
        <CastlePhoto
          src={castle.imageUrl}
          name={castle.name}
          priority={priority}
          sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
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
          <h3 className={cn("font-semibold leading-snug", !free && "text-muted-foreground")}>
            <a
              href={detailHref}
              onClick={openDetail}
              aria-haspopup="dialog"
              data-detail-link={castle.slug}
              className="outline-none after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:underline-offset-4"
            >
              {castle.name}
            </a>
          </h3>
          <p className="mt-1 line-clamp-3 min-h-[3lh] text-sm text-muted-foreground">{castle.description}</p>
        </div>

        <CastleSpecs castle={castle} />

        <TakenNote availability={availability} />

        {/* Free cards: price and button share a row (wrapping if the card is very narrow).
            Taken cards: the alternative-slot button carries a time range, so it goes full width
            under the price instead of competing with it for space. */}
        <div
          className={cn(
            "mt-auto flex gap-3 border-t pt-4",
            free ? "flex-wrap items-end justify-between" : "flex-col",
          )}
        >
          <div className="min-w-0">
            <p className={cn("text-xl font-semibold tabular-nums", !free && "text-muted-foreground")}>
              {formatEuro(castle.pricePerDayCents)}
            </p>
            <p className="text-xs text-muted-foreground">{nl.castle.perDay}</p>
          </div>
          <ReserveAction
            slug={castle.slug}
            availability={availability}
            slot={slot}
            className={cn("relative z-10", !free && "w-full")}
          />
        </div>

        <a
          href={detailHref}
          onClick={openDetail}
          aria-haspopup="dialog"
          className="relative z-10 -mt-2 inline-flex items-center gap-1 self-start rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Info className="size-3.5" aria-hidden="true" />
          {nl.castle.openDetail}
          <span className="sr-only"> {nl.castle.openDetailFor(castle.name)}</span>
        </a>
      </div>
    </article>
  );
}
