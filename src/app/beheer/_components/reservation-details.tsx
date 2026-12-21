import { Mail, MapPin, Phone } from "lucide-react";
import { CastlePhoto } from "@/components/castle/castle-photo";
import { PriceSummaryTable } from "@/components/reservation/price-summary";
import { nl } from "@/i18n/nl";
import type { ReservationDetail } from "@/server/admin";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { formatDateTime, timeOf } from "@/app/beheer/_lib/dates";
import { StatusActions } from "@/app/beheer/_components/status-actions";
import { StatusBadge } from "@/app/beheer/_components/status";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b px-4 py-4 last:border-b-0">
      <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

export function ReservationDetails({ r }: { r: ReservationDetail }) {
  const date = r.startsAt.slice(0, 10);
  const address = `${r.street}, ${r.postcode} ${r.city}`;
  const mapUrl = `https://www.openstreetmap.org/search?${new URLSearchParams({ query: address })}`;

  return (
    <div>
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <StatusBadge status={r.status} />
      </div>
      {r.status !== "cancelled" && <StatusActions id={r.id} status={r.status} size="default" className="px-4 pt-3" />}

      <Section title={adminCopy.details.castle}>
        <div className="flex items-center gap-3">
          <CastlePhoto src={r.castleImageUrl} name={r.castleName} sizes="96px" className="w-24 shrink-0 rounded-lg" />
          <div>
            <p className="font-medium">{r.castleName}</p>
            <p className="text-muted-foreground">{nl.date.long(date)}</p>
            <p className="tabular-nums">{nl.date.timeRange(timeOf(r.startsAt), timeOf(r.endsAt))}</p>
            <p className="text-xs text-muted-foreground">{adminCopy.details.blockedUntil(timeOf(r.blockedUntil))}</p>
          </div>
        </div>
      </Section>

      <Section title={adminCopy.details.customer}>
        <p className="font-medium">{r.customerName}</p>
        <ul className="mt-1.5 grid gap-1">
          <li>
            <a href={`mailto:${r.email}`} className="inline-flex items-center gap-2 text-primary underline-offset-4 hover:underline">
              <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
              {r.email}
            </a>
          </li>
          <li>
            <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 text-primary underline-offset-4 hover:underline">
              <Phone className="size-4 text-muted-foreground" aria-hidden="true" />
              {r.phone}
            </a>
          </li>
        </ul>
      </Section>

      <Section title={adminCopy.details.address}>
        <p className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>
            {r.street}
            <br />
            {r.postcode} {r.city}
          </span>
        </p>
        <a href={mapUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block pl-6 text-xs text-primary underline-offset-4 hover:underline">
          {adminCopy.details.openMap}
        </a>
      </Section>

      <Section title={adminCopy.details.options}>
        <dl>
          <Row label={adminCopy.details.setup}>{nl.form.setupOptions[r.setupOption].label}</Row>
          <Row label={adminCopy.details.generator}>{r.needsGenerator ? adminCopy.details.yes : adminCopy.details.no}</Row>
          <Row label={adminCopy.details.delivery}>{r.delivery ? adminCopy.details.deliveryYes : adminCopy.details.deliveryNo}</Row>
        </dl>
      </Section>

      <Section title={adminCopy.details.notes}>
        <p className={r.notes ? "whitespace-pre-line" : "text-muted-foreground"}>{r.notes || adminCopy.details.noNotes}</p>
      </Section>

      <Section title={adminCopy.details.price}>
        <PriceSummaryTable price={r.price} />
      </Section>

      <Section title={adminCopy.details.meta}>
        <ul className="grid gap-0.5 text-xs text-muted-foreground">
          <li>{adminCopy.details.createdAt(formatDateTime(r.createdAt))}</li>
          {r.cancelledAt && <li>{adminCopy.details.cancelledAt(formatDateTime(r.cancelledAt))}</li>}
          {r.changeCount > 0 && <li>{adminCopy.details.changes(r.changeCount)}</li>}
        </ul>
      </Section>
    </div>
  );
}
