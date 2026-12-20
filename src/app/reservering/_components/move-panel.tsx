"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { businessRules } from "@/config/business-rules";
import { manageNl } from "@/lib/email/messages.nl";
import type { BusyWindow } from "@/server/manage";
import { busyWindowsAction, moveAction, type ActionState } from "../[reference]/actions";
import { ui } from "./ui";

const idle: ActionState = { status: "idle" };

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const toHhmm = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const OPEN = toMinutes(businessRules.openingTime);
const CLOSE = toMinutes(businessRules.closingTime);
const MIN = businessRules.minDurationMinutes;
const TIMES: number[] = [];
for (let t = OPEN; t <= CLOSE; t += businessRules.timeStepMinutes) TIMES.push(t);

interface Props {
  reference: string;
  token: string;
  movesLeft: number;
  bufferMinutes: number;
  current: { date: string; start: string; end: string };
  minDate: string;
  maxDate: string;
}

/**
 * Move form: pick a date, see when the castle is taken that day, choose new times.
 * The options only guide the customer; the server re-checks everything (and the DB constraint has the last word).
 */
export function MovePanel({ reference, token, movesLeft, bufferMinutes, current, minDate, maxDate }: Props) {
  const [state, formAction, pending] = useActionState(moveAction, idle);
  const [date, setDate] = useState(current.date);
  const [start, setStart] = useState(current.start);
  const [end, setEnd] = useState(current.end);
  const [busy, setBusy] = useState<BusyWindow[] | null>(null);
  const [loading, startLoading] = useTransition();

  useEffect(() => {
    if (!date) return;
    let stale = false;
    startLoading(async () => {
      const windows = await busyWindowsAction(reference, token, date);
      if (!stale) setBusy(windows ?? []);
    });
    return () => {
      stale = true;
    };
  }, [date, reference, token]);

  // The new booking occupies [start, end + buffer); it may not touch any busy window.
  const windows = useMemo(() => (busy ?? []).map((w) => ({ start: toMinutes(w.start), end: toMinutes(w.end) })), [busy]);
  const fits = (s: number, e: number) => e - s >= MIN && e <= CLOSE && windows.every((w) => !(s < w.end && e + bufferMinutes > w.start));
  const startOk = (s: number) => fits(s, s + MIN);
  const endOk = (e: number) => fits(toMinutes(start), e);

  const startTimes = TIMES.filter((t) => t + MIN <= CLOSE);
  const endTimes = TIMES.filter((t) => t >= toMinutes(start) + MIN);

  /** Changing the start keeps the chosen duration (clamped to closing time). */
  function chooseStart(value: string) {
    const duration = Math.max(MIN, toMinutes(end) - toMinutes(start));
    setStart(value);
    setEnd(toHhmm(Math.min(CLOSE, toMinutes(value) + duration)));
  }

  const selectionFits = startOk(toMinutes(start)) && endOk(toMinutes(end));
  const unchanged = date === current.date && start === current.start && end === current.end;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="reference" value={reference} />
      <input type="hidden" name="token" value={token} />
      <p className={ui.muted}>{manageNl.move.body(movesLeft)}</p>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1 sm:col-span-1">
          <span className={ui.label}>{manageNl.move.date}</span>
          <input
            type="date"
            name="date"
            required
            min={minDate}
            max={maxDate}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={ui.input}
          />
        </label>
        <label className="block space-y-1">
          <span className={ui.label}>{manageNl.move.start}</span>
          <select name="start" value={start} onChange={(e) => chooseStart(e.target.value)} className={ui.input}>
            {startTimes.map((t) => (
              <option key={t} value={toHhmm(t)} disabled={!startOk(t)}>
                {toHhmm(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className={ui.label}>{manageNl.move.end}</span>
          <select name="end" value={end} onChange={(e) => setEnd(e.target.value)} className={ui.input}>
            {endTimes.map((t) => (
              <option key={t} value={toHhmm(t)} disabled={!endOk(t)}>
                {toHhmm(t)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div aria-live="polite" className="text-sm">
        {loading || busy === null ? (
          <p className={ui.muted}>{manageNl.move.checking}</p>
        ) : busy.length === 0 ? (
          <p className="text-emerald-800">{manageNl.move.free}</p>
        ) : (
          <p className="text-slate-700">
            {manageNl.move.busy}{" "}
            <span className="font-medium">{busy.map((w) => `${w.start}–${w.end}`).join(", ")}</span>
          </p>
        )}
      </div>

      {busy !== null && !loading && !selectionFits && (
        <p className={ui.alertInfo}>{manageNl.move.conflict}</p>
      )}

      {state.status === "error" && (
        <p role="alert" className={ui.alertError}>
          {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={ui.buttonPrimary} disabled={pending || loading || !selectionFits || unchanged}>
          {manageNl.move.button}
        </button>
        <span className="text-sm text-slate-500">{manageNl.move.reconfirmNote}</span>
      </div>
    </form>
  );
}
