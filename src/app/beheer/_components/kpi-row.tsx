import { CalendarCheck, Clock, Truck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { nl } from "@/i18n/nl";
import { addDays, todayInAmsterdam } from "@/lib/local-time";
import { getKpis } from "@/server/admin";
import { requireAdmin } from "@/app/beheer/_lib/auth";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { mondayOf } from "@/app/beheer/_lib/dates";

function Kpi({ icon: Icon, label, value, hint, accent }: { icon: typeof Clock; label: string; value: number | string; hint: string; accent?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
      <div className={accent ? "flex size-10 items-center justify-center rounded-lg bg-amber-100 text-amber-800" : "flex size-10 items-center justify-center rounded-lg bg-brand-green-soft text-brand-green-strong"}>
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tabular-nums leading-tight">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

export async function KpiRow() {
  await requireAdmin();
  const today = todayInAmsterdam();
  const weekStart = mondayOf(today);
  const kpis = await getKpis(today, weekStart);
  return (
    <section aria-label="Kerncijfers" className="mt-5 grid gap-3 sm:grid-cols-3">
      <Kpi
        icon={CalendarCheck}
        label={adminCopy.kpi.week}
        value={kpis.reservationsThisWeek}
        hint={adminCopy.kpi.weekHint(nl.date.short(weekStart), nl.date.short(addDays(weekStart, 6)))}
      />
      <Kpi icon={Clock} label={adminCopy.kpi.open} value={kpis.openRequests} hint={adminCopy.kpi.openHint} accent={kpis.openRequests > 0} />
      <Kpi icon={Truck} label={adminCopy.kpi.today} value={kpis.castlesBookedToday} hint={adminCopy.kpi.todayHint(kpis.activeCastles)} />
    </section>
  );
}

export function KpiRowSkeleton() {
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-[86px] rounded-xl" />
      ))}
    </div>
  );
}
