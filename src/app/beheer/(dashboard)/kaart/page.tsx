import { Suspense } from "react";
import Link from "next/link";
import { MapPinOff } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { businessRules } from "@/config/business-rules";
import { nl } from "@/i18n/nl";
import { haversineKm } from "@/lib/delivery-distance";
import { geocodeAddress } from "@/lib/geocode";
import { addDays, nextSaturday, todayInAmsterdam } from "@/lib/local-time";
import { cn } from "@/lib/utils";
import { getReservationsOnDay } from "@/server/admin";
import { requireAdmin } from "@/app/beheer/_lib/auth";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { parseDateParam, timeOf } from "@/app/beheer/_lib/dates";
import { mapHref, planningHref } from "@/app/beheer/_lib/urls";
import { DateNav } from "@/app/beheer/_components/date-nav";
import { DeploymentMap, type MapMarker } from "@/app/beheer/_components/deployment-map";
import { StatusBadge, statusStyles } from "@/app/beheer/_components/status";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const { depot, deliveryRadiusKm } = businessRules;

async function MapSection({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const query = await searchParams;
  const today = todayInAmsterdam();
  const saturday = nextSaturday(today);
  const date = parseDateParam(query.datum) ?? saturday;

  const reservations = await getReservationsOnDay(date);
  const located = await Promise.all(
    reservations.map(async (r) => ({ r, geo: await geocodeAddress({ street: r.street, postcode: r.postcode, city: r.city }) })),
  );

  const markers: MapMarker[] = located.flatMap(({ r, geo }) =>
    geo
      ? [
          {
            id: r.id,
            lat: geo.lat,
            lng: geo.lng,
            status: r.status,
            title: r.castleName,
            lines: [
              `${timeOf(r.startsAt)}–${timeOf(r.endsAt)} · ${adminCopy.status[r.status]}`,
              `${r.customerName}`,
              `${r.street}, ${r.city}${r.delivery ? "" : ` (${adminCopy.map.selfPickup})`}`,
            ],
            href: planningHref({ date, view: "dag", reference: r.reference }),
            linkLabel: adminCopy.map.details,
          },
        ]
      : [],
  );
  const missing = located.filter((l) => !l.geo).map((l) => l.r);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{adminCopy.map.title}</h2>
          <p className="text-sm text-muted-foreground first-letter:uppercase">
            {nl.date.long(date)} · {adminCopy.planning.count(reservations.length)}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <DateNav
          action="/beheer/kaart"
          date={date}
          previousHref={mapHref(addDays(date, -1))}
          nextHref={mapHref(addDays(date, 1))}
          previousLabel={adminCopy.planning.previousDay}
          nextLabel={adminCopy.planning.nextDay}
          quickLinks={[
            { label: adminCopy.planning.today, href: mapHref(today), active: date === today },
            { label: adminCopy.planning.saturday, href: mapHref(saturday), active: date === saturday },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_20rem]">
        <DeploymentMap
          depot={{ lat: depot.lat, lng: depot.lng, label: `${adminCopy.map.depot}, ${depot.street}, ${depot.city}` }}
          radiusKm={deliveryRadiusKm}
          markers={markers}
        />

        <aside className="rounded-xl border bg-card">
          <h3 className="border-b px-4 py-3 text-sm font-semibold">{adminCopy.map.list}</h3>
          {reservations.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted-foreground">{adminCopy.map.none}</p>
          ) : (
            <ul className="max-h-[500px] divide-y overflow-y-auto">
              {located.map(({ r, geo }) => {
                const km = geo ? Math.round(haversineKm(geo, depot)) : null;
                const precision = geo ? adminCopy.map.precision[geo.precision] : null;
                return (
                  <li key={r.id}>
                    <Link
                      href={planningHref({ date, view: "dag", reference: r.reference })}
                      className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted focus-visible:outline-none"
                    >
                      <span
                        aria-hidden="true"
                        className={cn("mt-1 size-3 shrink-0 rounded-full ring-2 ring-white", !geo && "opacity-30")}
                        style={{ backgroundColor: statusStyles[r.status].marker }}
                      />
                      <span className="min-w-0 text-sm">
                        <span className="block font-medium break-words">{r.castleName}</span>
                        <span className="block text-xs text-muted-foreground tabular-nums">
                          {timeOf(r.startsAt)}–{timeOf(r.endsAt)} · {r.customerName}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {r.city}
                          {km !== null && ` · ${adminCopy.map.distance(km)}`}
                          {km !== null && km > deliveryRadiusKm && (
                            <span className="font-medium text-destructive"> · {adminCopy.map.outside}</span>
                          )}
                          {precision && ` · ${precision}`}
                        </span>
                        <StatusBadge status={r.status} className="mt-1" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {missing.length > 0 && (
            <div className="border-t px-4 py-3 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                <MapPinOff className="size-4" aria-hidden="true" />
                {adminCopy.map.notFound(missing.length)}
              </p>
              <ul className="mt-1 grid gap-0.5">
                {missing.map((r) => (
                  <li key={r.id}>
                    {r.reference}: {r.street}, {r.postcode} {r.city}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

export default function MapPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-4">
          <Skeleton className="h-14 w-80" />
          <Skeleton className="h-[560px] rounded-xl" />
        </div>
      }
    >
      <MapSection searchParams={searchParams} />
    </Suspense>
  );
}
