import { Suspense } from "react";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { ReservationForm } from "@/components/reservation/reservation-form";
import { castleAvailability, slotFromSearchParams, slotSearchParams } from "@/lib/availability";
import { getBlockedRanges } from "@/server/availability";
import { getCastleViewBySlug } from "@/server/catalogue";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function ReservationContent({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  await io(); // slot validation depends on today's date
  const castle = await getCastleViewBySlug(slug);
  if (!castle) notFound();

  const { slot, issue } = slotFromSearchParams(query);
  // An invalid slot goes back to the overview, where the picker explains what is wrong.
  if (issue) redirect(`/?${slotSearchParams(slot)}`);

  const availability = castleAvailability(castle, slot, await getBlockedRanges(slot.date, [castle.id]));
  return <ReservationForm castle={castle} slot={slot} availability={availability} />;
}

function FormSkeleton() {
  return (
    <div className="grid gap-6">
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <Skeleton className="h-[640px] rounded-2xl" />
      </div>
    </div>
  );
}

export default function ReservePage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Suspense fallback={<FormSkeleton />}>
        <ReservationContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
