"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Info, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { CastleCard } from "@/components/castle/castle-card";
import { CastleDetail } from "@/components/castle/castle-detail";
import { useCastleDetail } from "@/components/castle/use-castle-detail";
import { useSlotNavigation } from "@/components/booking/slot-navigation";
import {
  activeFilterCount,
  AGE_OPTIONS,
  CHILDREN_OPTIONS,
  EMPTY_FILTERS,
  matchesFilters,
  type CastleFilters,
} from "@/components/booking/castle-filters";
import { nl } from "@/i18n/nl";
import type { Slot } from "@/lib/availability";
import { cn } from "@/lib/utils";
import type { CastleWithAvailability } from "@/server/availability";
import type { CastleView } from "@/server/catalogue";

const CATEGORIES = Object.keys(nl.categories) as CastleView["category"][];

function FilterPanel({ filters, onChange }: { filters: CastleFilters; onChange: (f: CastleFilters) => void }) {
  const set = <K extends keyof CastleFilters>(key: K, value: CastleFilters[K]) => onChange({ ...filters, [key]: value });

  return (
    <div className="grid gap-5">
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{nl.filters.category}</legend>
        <div className="flex flex-wrap gap-1.5">
          {[null, ...CATEGORIES].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={filters.category === c}
              onClick={() => set("category", c)}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition-colors",
                filters.category === c
                  ? "border-brand-navy bg-brand-navy text-white"
                  : "bg-background hover:border-brand-navy/40 hover:bg-secondary",
              )}
            >
              {c ? nl.categories[c] : nl.filters.allCategories}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
        <div className="grid gap-1.5">
          <Label htmlFor="filter-age">{nl.filters.age}</Label>
          <NativeSelect
            id="filter-age"
            className="w-full [&_select]:h-10"
            value={filters.youngestAge ?? ""}
            onChange={(e) => set("youngestAge", e.target.value ? Number(e.target.value) : null)}
          >
            <NativeSelectOption value="">{nl.filters.ageAny}</NativeSelectOption>
            {AGE_OPTIONS.map((a) => (
              <NativeSelectOption key={a} value={a}>
                {nl.filters.ageOption(a)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="filter-children">{nl.filters.children}</Label>
          <NativeSelect
            id="filter-children"
            className="w-full [&_select]:h-10"
            value={filters.children ?? ""}
            onChange={(e) => set("children", e.target.value ? Number(e.target.value) : null)}
          >
            <NativeSelectOption value="">{nl.filters.childrenAny}</NativeSelectOption>
            {CHILDREN_OPTIONS.map((n) => (
              <NativeSelectOption key={n} value={n}>
                {nl.filters.childrenOption(n)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">{nl.filters.space}</legend>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="filter-length" className="text-xs text-muted-foreground">
              {nl.filters.length}
            </Label>
            <Input
              id="filter-length"
              inputMode="decimal"
              placeholder={nl.filters.lengthPlaceholder}
              className="h-10"
              value={filters.spaceLength}
              onChange={(e) => set("spaceLength", e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="filter-width" className="text-xs text-muted-foreground">
              {nl.filters.width}
            </Label>
            <Input
              id="filter-width"
              inputMode="decimal"
              placeholder={nl.filters.widthPlaceholder}
              className="h-10"
              value={filters.spaceWidth}
              onChange={(e) => set("spaceWidth", e.target.value)}
            />
          </div>
        </div>
        <p className="flex gap-1.5 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {nl.filters.spaceHint}
        </p>
      </fieldset>

      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="filter-only-free">{nl.filters.onlyFree}</Label>
        <Switch id="filter-only-free" checked={filters.onlyFree} onCheckedChange={(v) => set("onlyFree", v)} />
      </div>
    </div>
  );
}

export function CastleBrowser({ items, slot }: { items: CastleWithAvailability[]; slot: Slot }) {
  const { pending } = useSlotNavigation();
  const [filters, setFilters] = useState<CastleFilters>(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const detail = useCastleDetail();
  // Looked up in all items, not only the filtered ones, so a shared link always opens.
  const detailItem = detail.slug ? items.find((i) => i.castle.slug === detail.slug) : undefined;
  const cardProps = (i: CastleWithAvailability) => ({
    castle: i.castle,
    availability: i.availability,
    slot,
    detailHref: detail.linkFor(i.castle.slug),
    onOpenDetail: detail.open,
  });

  const { free, taken } = useMemo(() => {
    const visible = items.filter((i) => matchesFilters(i.castle, filters));
    return {
      free: visible.filter((i) => i.availability.status === "free"),
      taken: filters.onlyFree ? [] : visible.filter((i) => i.availability.status === "taken"),
    };
  }, [items, filters]);

  const totalFree = items.filter((i) => i.availability.status === "free").length;
  const active = activeFilterCount(filters);

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-8">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              className="flex items-center gap-2 font-semibold lg:pointer-events-none"
              aria-expanded={showFilters}
              aria-controls="filter-panel"
              onClick={() => setShowFilters((s) => !s)}
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              {nl.filters.heading}
              {active > 0 && (
                <span className="rounded-full bg-brand-green-strong px-1.5 text-xs text-white tabular-nums">{active}</span>
              )}
              <ChevronDown className={cn("size-4 transition-transform lg:hidden", showFilters && "rotate-180")} aria-hidden="true" />
            </button>
            {active > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
                {nl.filters.clear}
              </Button>
            )}
          </div>
          <div id="filter-panel" className={cn("mt-4", showFilters ? "block" : "hidden lg:block")}>
            <FilterPanel filters={filters} onChange={setFilters} />
          </div>
        </div>
      </aside>

      <div className={cn("min-w-0 transition-opacity", pending && "pointer-events-none opacity-50")} aria-busy={pending}>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold first-letter:uppercase">{nl.results.heading(nl.date.long(slot.date))}</h2>
          <p className="text-sm text-muted-foreground">
            {nl.date.timeRange(slot.start, slot.end)} · {nl.results.count(totalFree, items.length)}
          </p>
        </div>

        {free.length === 0 && taken.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
            <p className="text-muted-foreground">{nl.results.noneMatch}</p>
            <Button variant="outline" className="mt-4" onClick={() => setFilters(EMPTY_FILTERS)}>
              {nl.results.resetFilters}
            </Button>
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {free.map((i, idx) => (
                <CastleCard key={i.castle.id} {...cardProps(i)} priority={idx < 3} />
              ))}
            </div>
            {taken.length > 0 && (
              <section className="mt-10" aria-labelledby="taken-heading">
                <h3 id="taken-heading" className="mb-4 text-base font-semibold text-muted-foreground">
                  {nl.results.takenHeading} ({taken.length})
                </h3>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {taken.map((i) => (
                    <CastleCard key={i.castle.id} {...cardProps(i)} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <CastleDetail item={detailItem} slot={slot} onClose={detail.close} />
    </div>
  );
}
