"use client";

import { useState } from "react";
import { CalendarDays, Clock, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useSlotNavigation } from "@/components/booking/slot-navigation";
import { businessRules } from "@/config/business-rules";
import { nl } from "@/i18n/nl";
import {
  durationMinutes,
  minutesToTime,
  slotIssue,
  timeOptions,
  timeToMinutes,
  type Slot,
  type SlotIssue,
} from "@/lib/availability";
import { cn } from "@/lib/utils";

interface SlotPickerProps {
  initial: Slot;
  initialIssue: SlotIssue | null;
  minDate: string;
  maxDate: string;
  /** Upcoming weekend days, offered as one-tap choices. */
  quickDates: string[];
}

const TIMES = timeOptions();
const { minDurationMinutes, openingTime, closingTime } = businessRules;

/** Keep the slot valid while the customer edits one field: shift the end time along with the start. */
function withStart(slot: Slot, start: string): Slot {
  const keep = Math.max(durationMinutes(slot), minDurationMinutes);
  const end = Math.min(timeToMinutes(start) + keep, timeToMinutes(closingTime));
  const minEnd = timeToMinutes(start) + minDurationMinutes;
  return { ...slot, start, end: minutesToTime(Math.max(end, minEnd)) };
}

export function SlotPicker({ initial, initialIssue, minDate, maxDate, quickDates }: SlotPickerProps) {
  const { pending, goToSlot } = useSlotNavigation();
  const [slot, setSlot] = useState(initial);
  const [issue, setIssue] = useState<SlotIssue | null>(initialIssue);

  const apply = (next: Slot) => {
    setSlot(next);
    const problem = slotIssue(next);
    setIssue(problem);
    if (!problem) goToSlot(next);
  };

  const startTimes = TIMES.filter((t) => timeToMinutes(t) + minDurationMinutes <= timeToMinutes(closingTime));
  const endTimes = TIMES.filter((t) => timeToMinutes(t) >= timeToMinutes(slot.start) + minDurationMinutes);

  return (
    <section aria-labelledby="slot-heading" className="rounded-2xl border bg-card p-4 shadow-lg shadow-brand-navy/5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="slot-heading" className="text-lg font-semibold">
          {nl.slot.heading}
        </h2>
        <span
          aria-live="polite"
          className={cn("flex items-center gap-1.5 text-sm text-muted-foreground transition-opacity", pending ? "opacity-100" : "opacity-0")}
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {pending ? nl.slot.loading : ""}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="col-span-2 grid gap-1.5 sm:col-span-1">
          <Label htmlFor="slot-date">
            <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
            {nl.slot.date}
          </Label>
          <Input
            id="slot-date"
            type="date"
            className="h-11 text-base"
            value={slot.date}
            min={minDate}
            max={maxDate}
            required
            onChange={(e) => e.target.value && apply({ ...slot, date: e.target.value })}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="slot-start">
            <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
            {nl.slot.start}
          </Label>
          <NativeSelect
            id="slot-start"
            className="w-full [&_select]:h-11 [&_select]:text-base"
            value={slot.start}
            onChange={(e) => apply(withStart(slot, e.target.value))}
          >
            {startTimes.map((t) => (
              <NativeSelectOption key={t} value={t}>
                {t}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="slot-end">
            <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
            {nl.slot.end}
          </Label>
          <NativeSelect
            id="slot-end"
            className="w-full [&_select]:h-11 [&_select]:text-base"
            value={slot.end}
            onChange={(e) => apply({ ...slot, end: e.target.value })}
          >
            {endTimes.map((t) => (
              <NativeSelectOption key={t} value={t}>
                {t}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">{nl.slot.quickPicks}:</span>
        {quickDates.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => apply({ ...slot, date: d })}
            aria-pressed={slot.date === d}
            className={cn(
              "rounded-full border px-3 py-1 text-sm font-medium transition-colors first-letter:uppercase",
              slot.date === d
                ? "border-brand-navy bg-brand-navy text-white"
                : "bg-background hover:border-brand-navy/40 hover:bg-secondary",
            )}
          >
            {nl.date.short(d)}
          </button>
        ))}
      </div>

      <p className={cn("mt-3 text-sm", issue ? "font-medium text-destructive" : "text-muted-foreground")} role={issue ? "alert" : undefined}>
        {issue ? nl.slot.issues[issue] : nl.slot.hours(openingTime, closingTime, minDurationMinutes / 60)}
      </p>
    </section>
  );
}
