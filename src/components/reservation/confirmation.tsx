"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Mail, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CastlePhoto } from "@/components/castle/castle-photo";
import { PriceSummaryTable } from "@/components/reservation/price-summary";
import { clearReservationDraft } from "@/components/reservation/draft";
import { nl } from "@/i18n/nl";
import type { ReservationConfirmation } from "@/lib/reservation-form";

export function Confirmation({ confirmation: c }: { confirmation: ReservationConfirmation }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus (and the viewport) to the result, so screen-reader and mobile users notice the change.
  useEffect(() => {
    clearReservationDraft();
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 size-8 shrink-0 text-brand-green-strong" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-brand-green-strong">{nl.confirmation.eyebrow}</p>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl">
              {nl.confirmation.title}
            </h1>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-brand-navy p-5 text-white">
          <p className="text-sm text-white/70">{nl.confirmation.reference}</p>
          <p className="mt-1 font-mono text-3xl font-semibold tracking-wider" data-testid="reservation-reference">
            {c.reference}
          </p>
          <p className="mt-1 text-sm text-white/70">{nl.confirmation.referenceHint}</p>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-[200px_1fr]">
          <CastlePhoto src={c.castleImageUrl} name={c.castleName} sizes="200px" className="rounded-xl" />
          <div className="grid content-start gap-3">
            <div>
              <p className="text-lg font-semibold">{c.castleName}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground first-letter:uppercase">
                <CalendarDays className="size-4" aria-hidden="true" />
                <span className="first-letter:uppercase">{nl.date.long(c.date)}</span>
              </p>
              <p className="text-muted-foreground">{nl.date.timeRange(c.start, c.end)}</p>
            </div>
            <ul className="text-sm text-muted-foreground">
              <li>
                {nl.form.setup}: {nl.form.setupOptions[c.setupOption].label}
              </li>
              {!c.delivery && <li>{nl.form.deliveryHint}</li>}
              {c.needsGenerator && <li>{nl.price.lines.generator}</li>}
              <li>{nl.confirmation.status}</li>
            </ul>
          </div>
        </div>

        <PriceSummaryTable price={c.price} className="mt-6 rounded-xl border p-4" />
        <p className="mt-2 text-xs text-muted-foreground">{nl.price.note}</p>

        <div className="mt-6 flex gap-3 rounded-xl bg-brand-green-soft p-4 text-sm">
          <Mail className="mt-0.5 size-5 shrink-0 text-brand-green-strong" aria-hidden="true" />
          <p>{nl.confirmation.emailSent(c.email)}</p>
        </div>

        <h2 className="mt-8 font-semibold">{nl.confirmation.nextSteps}</h2>
        <ol className="mt-3 grid gap-2 text-sm">
          {nl.confirmation.steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-navy text-xs font-semibold text-white">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="brand" size="xl">
            <a href={c.manageUrl}>
              <Settings2 data-icon="inline-start" aria-hidden="true" />
              {nl.confirmation.manage}
            </a>
          </Button>
          <Button asChild variant="outline" size="xl">
            <Link href="/">{nl.confirmation.another}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
