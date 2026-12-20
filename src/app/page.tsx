import { Suspense } from "react";
import { io } from "next/cache";
import { CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CastleBrowser } from "@/components/booking/castle-browser";
import { SlotNavigationProvider } from "@/components/booking/slot-navigation";
import { SlotPicker } from "@/components/booking/slot-picker";
import { nl } from "@/i18n/nl";
import { bookableDateRange, defaultSlot, slotFromSearchParams } from "@/lib/availability";
import { addDays, nextSaturday } from "@/lib/local-time";
import { availabilityFor } from "@/server/availability";
import { getCatalogue } from "@/server/catalogue";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads the slot from the URL; an invalid slot falls back to the default (and the picker explains why). */
async function resolveSlot(searchParams: SearchParams) {
  const query = await searchParams;
  await io(); // "today" decides the default slot and the bookable range: compute per request.
  const { slot, issue } = slotFromSearchParams(query);
  return { requested: slot, issue, effective: issue ? defaultSlot() : slot };
}

async function SlotSection({ searchParams }: { searchParams: SearchParams }) {
  const { requested, issue, effective } = await resolveSlot(searchParams);
  const { min, max } = bookableDateRange();
  const saturday = nextSaturday(min);
  const shown = issue ? effective : requested;
  return (
    <SlotPicker
      key={`${shown.date}-${shown.start}-${shown.end}`}
      initial={shown}
      initialIssue={issue}
      minDate={min}
      maxDate={max}
      quickDates={[saturday, addDays(saturday, 1), addDays(saturday, 7)]}
    />
  );
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const { effective } = await resolveSlot(searchParams);
  const items = await availabilityFor(await getCatalogue(), effective);
  return <CastleBrowser items={items} slot={effective} />;
}

function SlotPickerSkeleton() {
  return <Skeleton className="h-[212px] rounded-2xl border bg-card shadow-lg" />;
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
      <Skeleton className="h-14 rounded-2xl lg:h-96" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[460px] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-brand-green/20 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-28 sm:px-6 sm:pt-14">
        <p className="text-sm font-medium tracking-wide text-brand-green uppercase">{nl.hero.eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{nl.hero.title}</h1>
        <p className="mt-4 max-w-2xl text-base text-white/75 sm:text-lg">{nl.hero.lead}</p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
          {nl.hero.usps.map((usp) => (
            <li key={usp} className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-brand-green" aria-hidden="true" />
              {usp}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <Hero />
      <SlotNavigationProvider>
        <div className="relative mx-auto -mt-20 max-w-6xl px-4 sm:px-6">
          <Suspense fallback={<SlotPickerSkeleton />}>
            <SlotSection searchParams={searchParams} />
          </Suspense>
        </div>
        <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
          <Suspense fallback={<ResultsSkeleton />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </SlotNavigationProvider>
    </>
  );
}
