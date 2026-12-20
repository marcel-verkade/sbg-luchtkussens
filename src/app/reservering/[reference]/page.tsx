import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { businessRules } from "@/config/business-rules";
import { emailNl, manageNl } from "@/lib/email/messages.nl";
import { formatDate, reservationView, type ReservationView } from "@/lib/email/view";
import { addDays, todayInAmsterdam } from "@/lib/local-time";
import { findManagedReservation, managePolicy } from "@/server/manage";
import { CancelPanel } from "../_components/cancel-panel";
import { MovePanel } from "../_components/move-panel";
import { statusBadge, ui } from "../_components/ui";

export const metadata: Metadata = {
  title: manageNl.metaTitle,
  // The URL carries a secret token: keep it out of search engines and Referer headers.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ManageReservationPage({ params, searchParams }: PageProps<"/reservering/[reference]">) {
  return (
    <div className="min-h-full flex-1 bg-slate-50">
      <header className={`${ui.navyBg} text-white`}>
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="font-bold">
            {emailNl.brand} <span className="font-normal text-emerald-300">{emailNl.brandSuffix}</span>
          </Link>
          <span className="text-sm text-slate-300">{emailNl.company}</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <Suspense fallback={<p className={ui.muted}>{manageNl.loading}</p>}>
          <ManageReservation params={params} searchParams={searchParams} />
        </Suspense>
        <p className="text-center text-xs text-slate-500">{emailNl.demoNotice}</p>
      </main>
    </div>
  );
}

async function ManageReservation({
  params,
  searchParams,
}: Pick<PageProps<"/reservering/[reference]">, "params" | "searchParams">) {
  const [{ reference }, query] = await Promise.all([params, searchParams]);
  const token = typeof query.token === "string" ? query.token : undefined;
  const managed = await findManagedReservation(reference, token);
  if (!managed || !token) return <NotFound />;

  const { reservation, castle } = managed;
  const view = reservationView(reservation, castle);
  const policy = managePolicy(reservation);
  const today = todayInAmsterdam();
  const done = query.done === "cancelled" || query.done === "moved" ? query.done : null;

  return (
    <>
      {done && (
        <p role="status" className={ui.alertSuccess}>
          {done === "cancelled" ? manageNl.cancel.success : manageNl.move.success}
        </p>
      )}

      <section className={ui.card} aria-labelledby="reservation-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={ui.label}>{emailNl.labels.reference}</p>
            <h1 id="reservation-heading" className={`font-mono text-2xl font-bold tracking-wide ${ui.navyText}`}>
              {view.reference}
            </h1>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusBadge[view.status]}`}>{view.statusLabel}</span>
        </div>
        <p className={`mt-2 ${ui.muted}`}>
          {reservation.cancelledAt
            ? manageNl.cancelledOn(formatDate(toLocalDate(reservation.cancelledAt)))
            : view.statusExplanation}
        </p>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row">
          {/* Plain <img>: catalogue photos are hot-linked from sbgverhuur.nl and next.config is shared. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={view.castleImageUrl}
            alt={view.castleName}
            className="h-36 w-full rounded-xl object-cover sm:w-48"
            referrerPolicy="no-referrer"
          />
          <div>
            <h2 className="text-xl font-bold text-slate-900">{view.castleName}</h2>
            <p className="mt-1 text-slate-800 first-letter:uppercase">{view.date}</p>
            <p className="text-slate-800">
              {view.startTime} – {view.endTime} uur
            </p>
          </div>
        </div>

        <Details view={view} />
        <Prices view={view} />
      </section>

      {!policy.isCancelled && !policy.isPast && (
        <section className={ui.card} aria-labelledby="actions-heading">
          <h2 id="actions-heading" className="text-lg font-bold text-slate-900">
            {manageNl.actions.heading}
          </h2>
          {policy.canCancel ? (
            <p className={`mt-1 ${ui.muted}`}>
              {manageNl.actions.cutoffInfo(businessRules.selfServiceCutoffDays, formatDate(policy.selfServiceDeadline))}
            </p>
          ) : (
            <p className={`mt-3 ${ui.alertInfo}`}>{manageNl.actions.insideCutoff(businessRules.selfServiceCutoffDays)}</p>
          )}

          <div className="mt-6 space-y-8">
            {policy.canCancel && (
              <ActionBlock title={manageNl.move.heading}>
                {policy.canMove ? (
                  <MovePanel
                    reference={reservation.reference}
                    token={token}
                    movesLeft={policy.movesLeft}
                    bufferMinutes={castle.bufferMinutes}
                    current={{ date: policy.eventDate, start: view.startTime, end: view.endTime }}
                    minDate={addDays(today, businessRules.minDaysAhead)}
                    maxDate={addDays(today, businessRules.maxDaysAhead)}
                  />
                ) : (
                  <p className={ui.muted}>{manageNl.move.used}</p>
                )}
              </ActionBlock>
            )}

            <ActionBlock title={policy.canCancel ? manageNl.cancel.heading : manageNl.cancel.requestHeading}>
              {policy.canCancel ? (
                <CancelPanel reference={reservation.reference} token={token} />
              ) : (
                <p className={ui.muted}>
                  {manageNl.cancel.requestBody}{" "}
                  <a href={emailNl.contact.url} className="font-medium text-[var(--brand-green-strong,#23843a)] underline">
                    {emailNl.contact.linkLabel}
                  </a>
                </p>
              )}
            </ActionBlock>
          </div>
        </section>
      )}

      {policy.isPast && !policy.isCancelled && <p className={ui.alertInfo}>{manageNl.eventPassed}</p>}

      <section className={ui.card}>
        <h2 className="font-bold text-slate-900">{manageNl.contactHeading}</h2>
        <p className={`mt-1 ${ui.muted}`}>
          {emailNl.contact.body}{" "}
          <a href={emailNl.contact.url} className="font-medium text-[var(--brand-green-strong,#23843a)] underline">
            {emailNl.contact.linkLabel}
          </a>
        </p>
      </section>
    </>
  );
}

function ActionBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-slate-200 pt-6 first:border-0 first:pt-0">
      <h3 className="mb-2 font-semibold text-slate-900">{title}</h3>
      {children}
    </div>
  );
}

function Details({ view }: { view: ReservationView }) {
  const rows: [string, ReactNode][] = [
    [emailNl.labels.address, <>{view.addressLines[0]}<br />{view.addressLines[1]}</>],
    [emailNl.labels.delivery, view.delivery],
    [emailNl.labels.setup, view.setup],
  ];
  if (view.extras.length > 0) rows.push([emailNl.labels.extras, view.extras.join(", ")]);
  if (view.notes) rows.push([emailNl.labels.notes, view.notes]);

  return (
    <dl className="mt-6 divide-y divide-slate-100 border-y border-slate-100">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-3 sm:grid-cols-3">
          <dt className={ui.label}>{label}</dt>
          <dd className="font-medium text-slate-900 sm:col-span-2">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Prices({ view }: { view: ReservationView }) {
  return (
    <div className="mt-6 rounded-xl bg-slate-50 p-4">
      <h3 className="mb-2 font-semibold text-slate-900">{emailNl.price.heading}</h3>
      <dl className="space-y-1 text-sm">
        {view.priceLines.map((line) => (
          <PriceRow key={line.label} label={line.label} amount={line.amount} />
        ))}
        <div className="border-t border-slate-200 pt-1" />
        <PriceRow label={emailNl.price.subtotal} amount={view.subtotal} />
        <PriceRow label={emailNl.price.vat} amount={view.vat} />
        <PriceRow label={emailNl.price.total} amount={view.total} strong />
      </dl>
      <p className="mt-2 text-xs text-slate-500">{emailNl.price.paymentNote}</p>
    </div>
  );
}

function PriceRow({ label, amount, strong }: { label: string; amount: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "text-base font-bold text-slate-900" : "text-slate-700"}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{amount}</dd>
    </div>
  );
}

function NotFound() {
  return (
    <section className={`${ui.card} text-center`}>
      <h1 className="text-xl font-bold text-slate-900">{manageNl.notFound.heading}</h1>
      <p className={`mt-2 ${ui.muted}`}>{manageNl.notFound.body}</p>
      <Link href="/" className={`mt-4 ${ui.buttonPrimary}`}>
        {manageNl.notFound.cta}
      </Link>
    </section>
  );
}

/** Dutch calendar date of a UTC instant, as "YYYY-MM-DD 00:00:00" for formatDate(). */
function toLocalDate(instant: Date): string {
  return `${todayInAmsterdam(instant)} 00:00:00`;
}
