import { Suspense } from "react";
import Link from "next/link";
import { MapPinned } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { nl } from "@/i18n/nl";
import { addDays, nextSaturday, todayInAmsterdam } from "@/lib/local-time";
import { cn } from "@/lib/utils";
import { getPlanning, getReservationDetail } from "@/server/admin";
import { requireAdmin } from "@/app/beheer/_lib/auth";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { mondayOf, nowTimeInAmsterdam, parseDateParam, toMinutes } from "@/app/beheer/_lib/dates";
import { mapHref, planningHref, type PlanningView } from "@/app/beheer/_lib/urls";
import { DateNav } from "@/app/beheer/_components/date-nav";
import { DetailSheet } from "@/app/beheer/_components/detail-sheet";
import { ReservationDetails } from "@/app/beheer/_components/reservation-details";
import { DayTimeline, TimelineLegend, WeekTimeline } from "@/app/beheer/_components/timeline";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function Planning({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const query = await searchParams;
  const today = todayInAmsterdam();
  const view: PlanningView = first(query.weergave) === "week" ? "week" : "dag";
  // Default: the coming Saturday, the busiest day for party rentals (and where the seed data is).
  const saturday = nextSaturday(today);
  const date = parseDateParam(query.datum) ?? saturday;
  const reference = first(query.reservering);

  const from = view === "week" ? mondayOf(date) : date;
  const days = view === "week" ? 7 : 1;
  const [planning, detail] = await Promise.all([getPlanning(from, days), reference ? getReservationDetail(reference) : null]);
  const step = view === "week" ? 7 : 1;
  const heading =
    view === "week" ? `${nl.date.short(from)} – ${nl.date.short(addDays(from, 6))}` : nl.date.long(date);
  const closeHref = planningHref({ date, view });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight first-letter:uppercase">{heading}</h2>
          <p className="text-sm text-muted-foreground">
            {adminCopy.planning.count(planning.reservations.length)}
            {view === "week" && ` · ${adminCopy.planning.weekHint}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-muted p-0.5" role="group" aria-label="Weergave">
            {(["dag", "week"] as const).map((v) => (
              <Link
                key={v}
                href={planningHref({ date, view: v })}
                aria-current={v === view ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground",
                  v === view && "bg-card text-foreground shadow-sm",
                )}
              >
                {v === "dag" ? adminCopy.planning.day : adminCopy.planning.week}
              </Link>
            ))}
          </div>
          {view === "dag" && (
            <Button asChild variant="outline">
              <Link href={mapHref(date)}>
                <MapPinned aria-hidden="true" />
                {adminCopy.nav.map}
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <DateNav
          action="/beheer"
          date={date}
          hidden={{ weergave: view }}
          previousHref={planningHref({ date: addDays(date, -step), view })}
          nextHref={planningHref({ date: addDays(date, step), view })}
          previousLabel={view === "week" ? adminCopy.planning.previousWeek : adminCopy.planning.previousDay}
          nextLabel={view === "week" ? adminCopy.planning.nextWeek : adminCopy.planning.nextDay}
          quickLinks={[
            { label: adminCopy.planning.today, href: planningHref({ date: today, view }), active: view === "dag" ? date === today : mondayOf(date) === mondayOf(today) },
            { label: adminCopy.planning.saturday, href: planningHref({ date: saturday, view }), active: view === "dag" ? date === saturday : mondayOf(date) === mondayOf(saturday) },
          ]}
        />
        <TimelineLegend />
      </div>

      <div className="mt-4">
        {view === "week" ? (
          <WeekTimeline weekStart={from} castles={planning.castles} reservations={planning.reservations} selected={reference} today={today} />
        ) : (
          <DayTimeline
            date={date}
            castles={planning.castles}
            reservations={planning.reservations}
            selected={reference}
            nowMinutes={date === today ? toMinutes(nowTimeInAmsterdam()) : undefined}
          />
        )}
      </div>

      {reference && (
        <DetailSheet
          closeHref={closeHref}
          title={detail?.reference ?? reference}
          description={detail ? `${detail.customerName} · ${detail.castleName}` : adminCopy.details.notFound}
        >
          {detail && <ReservationDetails r={detail} />}
        </DetailSheet>
      )}
    </>
  );
}

function PlanningSkeleton() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-14 w-80" />
      <Skeleton className="h-9 w-full max-w-xl" />
      <Skeleton className="h-[640px] rounded-xl" />
    </div>
  );
}

export default function PlanningPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PlanningSkeleton />}>
      <Planning searchParams={searchParams} />
    </Suspense>
  );
}
