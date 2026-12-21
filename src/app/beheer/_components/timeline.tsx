/**
 * Planning timeline: one row per castle, reservations as blocks on a time axis.
 * The lighter tail after each block is the castle's buffer (teardown, travel, next setup),
 * which the database also counts when it prevents double bookings.
 */
import Link from "next/link";
import { businessRules } from "@/config/business-rules";
import { nl } from "@/i18n/nl";
import { addDays } from "@/lib/local-time";
import { cn } from "@/lib/utils";
import type { AdminReservation, PlanningCastle } from "@/server/admin";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { minutesOnDay, timeOf, toMinutes } from "@/app/beheer/_lib/dates";
import { planningHref } from "@/app/beheer/_lib/urls";
import { statusStyles } from "@/app/beheer/_components/status";

/** Axis from opening time to midnight, so buffers that run past closing time stay visible. */
const AXIS_START = toMinutes(businessRules.openingTime);
const AXIS_END = 24 * 60;
const AXIS_SPAN = AXIS_END - AXIS_START;
const CLOSING = toMinutes(businessRules.closingTime);
const HOURS = Array.from({ length: AXIS_SPAN / 60 }, (_, i) => AXIS_START / 60 + i);

function pct(minutes: number): number {
  return ((Math.min(Math.max(minutes, AXIS_START), AXIS_END) - AXIS_START) / AXIS_SPAN) * 100;
}

/** Position of a reservation on one day's axis; null when it does not touch that day's window. */
function segment(r: AdminReservation, date: string) {
  const start = minutesOnDay(r.startsAt, date);
  const end = minutesOnDay(r.endsAt, date);
  const blocked = minutesOnDay(r.blockedUntil, date);
  if (blocked <= AXIS_START || start >= AXIS_END) return null;
  return {
    left: pct(start),
    width: Math.max(pct(end) - pct(start), 0),
    bufferWidth: Math.max(pct(blocked) - pct(Math.max(end, start)), 0),
  };
}

const gridLines = {
  backgroundImage: "linear-gradient(to right, var(--border) 1px, transparent 1px)",
  backgroundSize: `calc(100% / ${HOURS.length}) 100%`,
};

function blockTitle(r: AdminReservation): string {
  return `${r.reference} · ${adminCopy.status[r.status]}\n${r.customerName} (${r.city})\n${nl.date.timeRange(timeOf(r.startsAt), timeOf(r.endsAt))}, buffer tot ${timeOf(r.blockedUntil)}`;
}

function Block({ r, date, href, selected, compact }: { r: AdminReservation; date: string; href: string; selected: boolean; compact?: boolean }) {
  const seg = segment(r, date);
  if (!seg) return null;
  const style = statusStyles[r.status];
  return (
    <>
      <Link
        href={href}
        scroll={false}
        title={blockTitle(r)}
        aria-label={`${r.reference}, ${r.customerName}, ${timeOf(r.startsAt)} tot ${timeOf(r.endsAt)}, ${adminCopy.status[r.status]}`}
        className={cn(
          "absolute z-[1] flex items-center overflow-hidden rounded-md ring-1 ring-inset transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
          compact ? "inset-y-2" : "inset-y-1.5 px-2",
          style.block,
          r.status === "requested" && "border border-dashed border-amber-700/60",
          selected && "ring-3 ring-brand-navy",
        )}
        style={{ left: `${seg.left}%`, width: `${seg.width}%` }}
      >
        {!compact && (
          <span className="line-clamp-2 text-xs leading-tight break-words">
            <span className="font-semibold">{r.customerName}</span>{" "}
            <span className="tabular-nums opacity-80">
              {timeOf(r.startsAt)}–{timeOf(r.endsAt)}
            </span>
          </span>
        )}
      </Link>
      {seg.bufferWidth > 0 && (
        <div
          aria-hidden="true"
          className={cn("absolute rounded-r-md", compact ? "inset-y-2" : "inset-y-1.5", style.buffer)}
          style={{
            left: `${seg.left + seg.width}%`,
            width: `${seg.bufferWidth}%`,
            backgroundImage: "repeating-linear-gradient(135deg, transparent 0 4px, rgb(255 255 255 / 0.55) 4px 7px)",
          }}
        />
      )}
    </>
  );
}

function AfterClosing() {
  return (
    <div
      aria-hidden="true"
      title={adminCopy.planning.afterClosing}
      className="absolute inset-y-0 right-0 bg-muted/70"
      style={{ left: `${pct(CLOSING)}%` }}
    />
  );
}

function byCastle(reservations: AdminReservation[]) {
  const map = new Map<string, AdminReservation[]>();
  for (const r of reservations) map.set(r.castleId, [...(map.get(r.castleId) ?? []), r]);
  return map;
}

export function DayTimeline({
  date,
  castles,
  reservations,
  selected,
  nowMinutes,
}: {
  date: string;
  castles: PlanningCastle[];
  reservations: AdminReservation[];
  selected?: string;
  /** Minutes since midnight when `date` is today, for the "now" line. */
  nowMinutes?: number;
}) {
  const rows = byCastle(reservations);
  return (
    <div className="max-h-[75vh] overflow-auto rounded-xl border bg-card">
      <div className="min-w-[860px]">
        <div className="sticky top-0 z-[2] grid grid-cols-[13rem_1fr] border-b bg-card text-xs text-muted-foreground">
          <div className="sticky left-0 z-[3] bg-card px-3 py-2 font-medium">{adminCopy.planning.castle}</div>
          <div className="relative h-8">
            {HOURS.map((h, i) => (
              <span key={h} className="absolute top-2 -translate-x-1/2 tabular-nums" style={{ left: `${(i / HOURS.length) * 100}%` }}>
                {i === 0 ? null : `${String(h).padStart(2, "0")}`}
              </span>
            ))}
          </div>
        </div>
        <ul>
          {castles.map((castle) => {
            const items = rows.get(castle.id) ?? [];
            return (
              <li key={castle.id} className="group grid grid-cols-[13rem_1fr] border-b last:border-b-0">
                <div className="sticky left-0 z-[2] flex items-center gap-2 border-r bg-card px-3 py-2 group-hover:bg-muted/40">
                  <span className="text-sm leading-tight font-medium break-words">
                    {castle.name}
                  </span>
                  {items.length === 0 && <span className="ml-auto text-xs text-muted-foreground">{adminCopy.planning.free}</span>}
                </div>
                <div className="relative h-11 group-hover:bg-muted/20" style={gridLines}>
                  <AfterClosing />
                  {items.map((r) => (
                    <Block
                      key={r.id}
                      r={r}
                      date={date}
                      selected={r.reference === selected}
                      href={planningHref({ date, view: "dag", reference: r.reference })}
                    />
                  ))}
                  {nowMinutes !== undefined && nowMinutes > AXIS_START && nowMinutes < AXIS_END && (
                    <div aria-hidden="true" className="absolute inset-y-0 z-[1] w-0.5 bg-red-500/80" style={{ left: `${pct(nowMinutes)}%` }} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function WeekTimeline({
  weekStart,
  castles,
  reservations,
  selected,
  today,
}: {
  weekStart: string;
  castles: PlanningCastle[];
  reservations: AdminReservation[];
  selected?: string;
  today: string;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const rows = byCastle(reservations);
  const perDay = days.map((d) => reservations.filter((r) => r.startsAt.startsWith(d)).length);

  return (
    <div className="max-h-[75vh] overflow-auto rounded-xl border bg-card">
      <div className="min-w-[960px]">
        <div className="sticky top-0 z-[2] grid grid-cols-[13rem_repeat(7,1fr)] border-b bg-card text-xs">
          <div className="sticky left-0 z-[3] bg-card px-3 py-2 font-medium text-muted-foreground">{adminCopy.planning.castle}</div>
          {days.map((d, i) => (
            <Link
              key={d}
              href={planningHref({ date: d, view: "dag" })}
              className={cn(
                "border-l px-2 py-1.5 transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                d === today && "bg-brand-green-soft",
              )}
            >
              <span className="block font-medium first-letter:uppercase">{nl.date.short(d)}</span>
              <span className="block text-muted-foreground">{adminCopy.planning.count(perDay[i])}</span>
            </Link>
          ))}
        </div>
        <ul>
          {castles.map((castle) => {
            const items = rows.get(castle.id) ?? [];
            return (
              <li key={castle.id} className="group grid grid-cols-[13rem_repeat(7,1fr)] border-b last:border-b-0">
                <div className="sticky left-0 z-[2] flex items-center border-r bg-card px-3 py-2 group-hover:bg-muted/40">
                  <span className="text-sm leading-tight font-medium break-words">
                    {castle.name}
                  </span>
                </div>
                {days.map((d) => (
                  <div key={d} className={cn("relative h-11 border-l group-hover:bg-muted/20", d === today && "bg-brand-green-soft/50")}>
                    {items.map((r) => (
                      <Block
                        key={r.id}
                        r={r}
                        date={d}
                        compact
                        selected={r.reference === selected}
                        href={planningHref({ date: weekStart, view: "week", reference: r.reference })}
                      />
                    ))}
                  </div>
                ))}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function TimelineLegend() {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {(["confirmed", "requested"] as const).map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={cn("inline-block h-3 w-5 rounded-sm ring-1 ring-inset", statusStyles[s].block, s === "requested" && "border border-dashed border-amber-700/60")} />
          {adminCopy.status[s]}
        </li>
      ))}
      <li className="flex items-center gap-1.5">
        <span
          className="inline-block h-3 w-5 rounded-sm bg-brand-green/25"
          style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent 0 4px, rgb(255 255 255 / 0.55) 4px 7px)" }}
        />
        {adminCopy.planning.legendBuffer}
      </li>
      <li className="flex items-center gap-1.5">
        <span className="inline-block h-3 w-5 rounded-sm bg-muted ring-1 ring-border ring-inset" />
        {adminCopy.planning.afterClosingLegend}
      </li>
    </ul>
  );
}
