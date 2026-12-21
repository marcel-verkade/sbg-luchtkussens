import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { nl } from "@/i18n/nl";
import { todayInAmsterdam } from "@/lib/local-time";
import { cn } from "@/lib/utils";
import { getReservationDetail, LIST_LIMIT, listReservations, type ReservationStatus } from "@/server/admin";
import { requireAdmin } from "@/app/beheer/_lib/auth";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { formatDateTime, parseDateParam, timeOf } from "@/app/beheer/_lib/dates";
import { DetailSheet } from "@/app/beheer/_components/detail-sheet";
import { ReservationDetails } from "@/app/beheer/_components/reservation-details";
import { StatusActions } from "@/app/beheer/_components/status-actions";
import { StatusBadge } from "@/app/beheer/_components/status";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const STATUSES: ReservationStatus[] = ["requested", "confirmed", "cancelled"];

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

interface Filters {
  status: ReservationStatus | "alle";
  /** "" = no lower bound; absent = from today. */
  from: string;
  to: string;
  q: string;
}

function readFilters(query: Record<string, string | string[] | undefined>, today: string): Filters {
  const status = first(query.status);
  const fromParam = first(query.van);
  return {
    status: status === "alle" || STATUSES.includes(status as ReservationStatus) ? (status as Filters["status"]) : "requested",
    from: fromParam === undefined ? today : (parseDateParam(fromParam) ?? ""),
    to: parseDateParam(first(query.tot)) ?? "",
    q: (first(query.q) ?? "").slice(0, 100),
  };
}

function listHref(filters: Filters, reference?: string): string {
  const params = new URLSearchParams({ status: filters.status, van: filters.from });
  if (filters.to) params.set("tot", filters.to);
  if (filters.q) params.set("q", filters.q);
  if (reference) params.set("reservering", reference);
  return `/beheer/aanvragen?${params}`;
}

function FilterBar({ filters, today }: { filters: Filters; today: string }) {
  return (
    <form action="/beheer/aanvragen" className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[auto_auto_auto_1fr_auto]">
      <div className="grid gap-1.5">
        <Label htmlFor="f-status">{adminCopy.requests.status}</Label>
        <NativeSelect id="f-status" name="status" defaultValue={filters.status} className="w-full lg:w-44">
          {STATUSES.map((s) => (
            <NativeSelectOption key={s} value={s}>
              {adminCopy.status[s]}
            </NativeSelectOption>
          ))}
          <NativeSelectOption value="alle">{adminCopy.requests.statusAll}</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="f-from">{adminCopy.requests.from}</Label>
        <Input id="f-from" type="date" name="van" defaultValue={filters.from} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="f-to">{adminCopy.requests.to}</Label>
        <Input id="f-to" type="date" name="tot" defaultValue={filters.to} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="f-q">{adminCopy.requests.search}</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input id="f-q" type="search" name="q" defaultValue={filters.q} placeholder={adminCopy.requests.searchPlaceholder} className="pl-8" />
        </div>
      </div>
      <div className="flex items-end gap-2">
        <Button type="submit">{adminCopy.requests.apply}</Button>
        <Button asChild variant="ghost">
          <Link href={listHref({ status: "requested", from: today, to: "", q: "" })}>{adminCopy.requests.reset}</Link>
        </Button>
      </div>
    </form>
  );
}

async function Requests({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const query = await searchParams;
  const today = todayInAmsterdam();
  const filters = readFilters(query, today);
  const reference = first(query.reservering);
  const [{ rows, limited }, detail] = await Promise.all([
    listReservations({
      status: filters.status === "alle" ? undefined : filters.status,
      from: filters.from || undefined,
      to: filters.to || undefined,
      query: filters.q || undefined,
    }),
    reference ? getReservationDetail(reference) : null,
  ]);

  return (
    <>
      <FilterBar key={JSON.stringify(filters)} filters={filters} today={today} />
      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {adminCopy.requests.count(rows.length)}
        {limited && ` · ${adminCopy.requests.limited(LIST_LIMIT)}`}
      </p>

      {rows.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">{adminCopy.requests.empty}</div>
      ) : (
        <div className="mt-3 rounded-xl border bg-card">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{adminCopy.requests.columns.reference}</TableHead>
                <TableHead>{adminCopy.requests.columns.when}</TableHead>
                <TableHead>{adminCopy.requests.columns.castle}</TableHead>
                <TableHead>{adminCopy.requests.columns.customer}</TableHead>
                <TableHead>{adminCopy.requests.columns.status}</TableHead>
                <TableHead className="hidden xl:table-cell">{adminCopy.requests.columns.created}</TableHead>
                <TableHead className="pr-4">{adminCopy.requests.columns.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} className={cn("align-top", r.reference === reference && "bg-brand-green-soft/60")}>
                  <TableCell className="pl-4">
                    <Link
                      href={listHref(filters, r.reference)}
                      scroll={false}
                      className="font-mono font-medium text-primary underline-offset-4 hover:underline"
                      title={adminCopy.requests.details}
                    >
                      {r.reference}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <span className="block whitespace-nowrap first-letter:uppercase">{nl.date.short(r.startsAt.slice(0, 10))}</span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {timeOf(r.startsAt)}–{timeOf(r.endsAt)}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-44 whitespace-normal break-words">
                    {r.castleName}
                  </TableCell>
                  <TableCell>
                    <span className="block font-medium">{r.customerName}</span>
                    <span className="block max-w-56 text-xs whitespace-normal break-all text-muted-foreground">
                      {r.email}
                    </span>
                    <span className="block text-xs text-muted-foreground">{r.city}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell className="hidden text-xs text-muted-foreground xl:table-cell">{formatDateTime(r.createdAt)}</TableCell>
                  <TableCell className="pr-4">
                    {r.status === "cancelled" ? (
                      <span className="text-xs text-muted-foreground">—</span>
                    ) : (
                      <StatusActions id={r.id} status={r.status} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {reference && (
        <DetailSheet
          closeHref={listHref(filters)}
          title={detail?.reference ?? reference}
          description={detail ? `${detail.customerName} · ${detail.castleName}` : adminCopy.details.notFound}
        >
          {detail && <ReservationDetails r={detail} />}
        </DetailSheet>
      )}
    </>
  );
}

function RequestsSkeleton() {
  return (
    <div className="grid gap-4">
      <Skeleton className="h-[88px] rounded-xl" />
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}

export default function RequestsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <div className="mb-4">
        <h2 className="text-2xl font-semibold tracking-tight">{adminCopy.requests.title}</h2>
      </div>
      <Suspense fallback={<RequestsSkeleton />}>
        <Requests searchParams={searchParams} />
      </Suspense>
    </>
  );
}
