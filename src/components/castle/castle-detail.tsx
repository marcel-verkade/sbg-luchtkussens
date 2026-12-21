"use client";

import { useState } from "react";
import { CheckCircle2, ExternalLink, Sparkles, XCircle, XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { CastlePhoto } from "@/components/castle/castle-photo";
import { CastleSpecs } from "@/components/castle/castle-specs";
import { ReserveAction, TakenNote } from "@/components/castle/castle-availability";
import { useIsDesktop } from "@/components/castle/use-castle-detail";
import { nl } from "@/i18n/nl";
import type { Slot } from "@/lib/availability";
import { formatEuro, SETUP_OPTIONS, setupPriceCents, withVatCents } from "@/lib/pricing";
import type { CastleWithAvailability } from "@/server/availability";

/**
 * Everything about one castle: full description, all specs, setup prices and availability for the
 * chosen slot. A dialog on desktop, a bottom sheet on mobile; both are Radix dialogs, so focus is
 * trapped, Esc closes and focus returns to the card link that opened it.
 */
export function CastleDetail({
  item,
  slot,
  onClose,
}: {
  item: CastleWithAvailability | undefined;
  slot: Slot;
  onClose: () => void;
}) {
  const isDesktop = useIsDesktop();
  // Keep showing the last castle while the panel animates closed.
  const [shown, setShown] = useState(item);
  if (item && item !== shown) setShown(item);

  const open = Boolean(item);
  const onOpenChange = (next: boolean) => {
    if (!next) onClose();
  };
  // Return focus to the card that belongs to this castle, also when the panel came from a direct link
  // (then nothing on the page opened it, and Radix would leave focus on <body>).
  const onCloseAutoFocus = (e: Event) => {
    const link = shown && document.querySelector<HTMLElement>(`[data-detail-link="${CSS.escape(shown.castle.slug)}"]`);
    if (link) {
      e.preventDefault();
      link.focus({ preventScroll: true });
    }
  };

  if (!shown) return null;
  const body = <DetailBody item={shown} slot={slot} desktop={isDesktop} />;

  return isDesktop ? (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[90dvh] gap-0 overflow-y-auto overscroll-contain p-0 sm:max-w-2xl"
      >
        {body}
      </DialogContent>
    </Dialog>
  ) : (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[92dvh] gap-0 overflow-y-auto overscroll-contain rounded-t-2xl"
      >
        {body}
      </SheetContent>
    </Sheet>
  );
}

function DetailBody({ item, slot, desktop }: { item: CastleWithAvailability; slot: Slot; desktop: boolean }) {
  const { castle, availability } = item;
  const free = availability.status === "free";
  const Title = desktop ? DialogTitle : SheetTitle;
  const Description = desktop ? DialogDescription : SheetDescription;

  return (
    <>
      <div className="relative">
        <CastlePhoto
          src={castle.imageUrl}
          name={castle.name}
          sizes="(min-width: 640px) 672px, 100vw"
          className="aspect-[16/10] sm:aspect-[2/1]"
        />
        <DialogClose asChild>
          <Button variant="secondary" size="icon" className="absolute top-3 right-3 rounded-full bg-white/95 shadow-sm">
            <XIcon aria-hidden="true" />
            <span className="sr-only">{nl.detail.close}</span>
          </Button>
        </DialogClose>
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
          <Badge className="bg-white/95 text-brand-navy shadow-sm">{nl.categories[castle.category]}</Badge>
          {castle.interactive && (
            <Badge className="bg-brand-navy/90 text-white shadow-sm">
              <Sparkles aria-hidden="true" />
              {nl.castle.interactive}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-5 p-5 sm:p-6">
        <div className="grid gap-2">
          <Title className="text-xl font-semibold leading-snug text-foreground">{castle.name}</Title>
          <Description className="text-sm leading-relaxed text-muted-foreground">{castle.description}</Description>
        </div>

        <section aria-labelledby="detail-availability" className="grid gap-3 rounded-xl bg-secondary p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="detail-availability" className="text-sm font-semibold">
              {nl.detail.availability}
            </h3>
            {free ? (
              <Badge className="bg-brand-green-strong text-white">
                <CheckCircle2 aria-hidden="true" />
                {nl.castle.free}
              </Badge>
            ) : (
              <Badge className="bg-white text-destructive">
                <XCircle aria-hidden="true" />
                {nl.castle.taken}
              </Badge>
            )}
          </div>
          <p className="text-sm">
            <span className="first-letter:uppercase inline-block">{nl.date.long(slot.date)}</span>,{" "}
            <span className="tabular-nums">{nl.date.timeRange(slot.start, slot.end)}</span>
          </p>
          <TakenNote availability={availability} />
          <ReserveAction slug={castle.slug} availability={availability} slot={slot} className="w-full sm:w-auto sm:justify-self-start" />
        </section>

        <section aria-labelledby="detail-specs" className="grid gap-3">
          <h3 id="detail-specs" className="text-sm font-semibold">
            {nl.detail.specs}
          </h3>
          <CastleSpecs castle={castle} detailed className="sm:grid-cols-3" />
        </section>

        <Separator />

        <section aria-labelledby="detail-prices" className="grid gap-3">
          <h3 id="detail-prices" className="text-sm font-semibold">
            {nl.detail.prices}
          </h3>
          <dl className="grid gap-1.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt>{nl.detail.perDayExcl}</dt>
              <dd className="font-semibold tabular-nums">{formatEuro(castle.pricePerDayCents)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-muted-foreground">
              <dt>{nl.detail.perDayIncl}</dt>
              <dd className="tabular-nums">{formatEuro(withVatCents(castle.pricePerDayCents))}</dd>
            </div>
          </dl>
          <div className="grid gap-1.5">
            <p className="text-xs font-medium text-muted-foreground">{nl.detail.setupOptions}</p>
            <ul className="grid gap-2 text-sm">
              {SETUP_OPTIONS.map((option) => {
                const cents = setupPriceCents(castle, option);
                return (
                  <li key={option} className="flex justify-between gap-4 rounded-lg border px-3 py-2">
                    <span>
                      <span className="block font-medium">{nl.form.setupOptions[option].label}</span>
                      <span className="block text-xs text-muted-foreground">{nl.form.setupOptions[option].hint}</span>
                    </span>
                    <span className="shrink-0 tabular-nums">{cents === 0 ? nl.price.free : formatEuro(cents)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-muted-foreground">{nl.detail.deliveryNote}</p>
          </div>
        </section>

        <a
          href={castle.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 justify-self-start text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {nl.detail.productPage}
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
