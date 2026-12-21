"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, CalendarDays, Clock, Loader2, MapPin, Truck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CastlePhoto } from "@/components/castle/castle-photo";
import { CastleSpecs } from "@/components/castle/castle-specs";
import { reserveHref } from "@/components/castle/castle-availability";
import { Confirmation } from "@/components/reservation/confirmation";
import { DRAFT_KEY, INITIAL_VALUES, useStoredDraft, type Values } from "@/components/reservation/draft";
import { PriceSummaryTable } from "@/components/reservation/price-summary";
import { businessRules } from "@/config/business-rules";
import { nl } from "@/i18n/nl";
import { slotSearchParams, type CastleAvailability, type Slot } from "@/lib/availability";
import { lookupPostcode, type PostcodeLookup } from "@/lib/delivery-distance";
import { formatEuro, priceSummary, SETUP_OPTIONS, setupPriceCents, type SetupOption } from "@/lib/pricing";
import {
  fieldErrors,
  normalizePostcode,
  reservationFormSchema,
  type FieldErrors,
  type ReservationActionState,
  type ReservationField,
} from "@/lib/reservation-form";
import { cn } from "@/lib/utils";
import { createReservation } from "@/server/reservations";
import type { CastleView } from "@/server/catalogue";

const FIELD_ORDER: ReservationField[] = ["customerName", "email", "phone", "street", "postcode", "city", "setupOption", "notes"];

type PostcodeState = { status: "idle" } | { status: "checking" } | { status: "done"; result: PostcodeLookup };

function Field({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <div id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </div>
      ) : null}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl border bg-card p-4 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 aria-hidden="true" className="mb-4 font-semibold">
        {title}
      </h2>
      {children}
    </fieldset>
  );
}

export function ReservationForm({
  castle,
  slot,
  availability,
}: {
  castle: CastleView;
  slot: Slot;
  availability: CastleAvailability;
}) {
  const [state, formAction, pending] = useActionState<ReservationActionState, FormData>(createReservation, { status: "idle" });
  const storedDraft = useStoredDraft();
  const [edited, setEdited] = useState<Values | null>(null);
  const values = edited ?? storedDraft ?? INITIAL_VALUES;
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const [postcode, setPostcode] = useState<PostcodeState>({ status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (edited) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(edited));
  }, [edited]);

  // Bring the server's answer into view: the submit button may be far below the message.
  useEffect(() => {
    if (state.status === "taken" || state.status === "limit" || state.status === "error" || state.status === "unknownCastle") {
      messageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (state.status === "invalid") {
      const first = FIELD_ORDER.find((f) => state.errors[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
    }
  }, [state]);

  if (state.status === "success") return <Confirmation confirmation={state.confirmation} />;

  const serverErrors = state.status === "invalid" ? state.errors : {};
  const errorFor = (field: ReservationField) => clientErrors[field] ?? serverErrors[field];

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setEdited((current) => ({ ...(current ?? storedDraft ?? INITIAL_VALUES), [key]: value }));
    if (clientErrors[key]) setClientErrors((errors) => ({ ...errors, [key]: undefined }));
  };

  const effectiveSetup: SetupOption = values.delivery ? values.setupOption : "self";
  const price = priceSummary(castle, { setupOption: effectiveSetup, needsGenerator: values.needsGenerator });
  const slotTaken = availability.status === "taken";

  const checkPostcode = async () => {
    const normalized = normalizePostcode(values.postcode);
    if (normalized !== values.postcode) set("postcode", normalized);
    setPostcode({ status: "checking" });
    const result = await lookupPostcode(values.postcode);
    if (!result) return setPostcode({ status: "idle" });
    setPostcode({ status: "done", result });
    if (!values.city.trim() && result.city) set("city", result.city);
  };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const parsed = reservationFormSchema.safeParse({ ...values, ...slot, castleSlug: castle.slug });
    if (parsed.success) {
      setClientErrors({});
      return; // let the form action run
    }
    event.preventDefault();
    const errors = fieldErrors(parsed.error);
    setClientErrors(errors);
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"], #${first}`)?.focus();
  };

  const inputProps = (field: keyof Values & ReservationField) => ({
    id: field,
    name: field,
    value: values[field] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(field, e.target.value as Values[typeof field]),
    "aria-invalid": errorFor(field) ? true : undefined,
    "aria-describedby": errorFor(field) ? `${field}-error` : undefined,
    className: "h-11 text-base sm:text-sm",
  });

  const hasAnyError = Object.values(clientErrors).some(Boolean) || state.status === "invalid";

  return (
    <div>
      <Link
        href={`/?${slotSearchParams(slot)}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {nl.form.back}
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{nl.form.heading}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{nl.form.intro}</p>

      {slotTaken && (
        <Alert variant="destructive" className="mt-6">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>{nl.form.slotTaken}</AlertTitle>
          <AlertDescription>
            {availability.suggestion ? (
              <Link className="font-medium underline underline-offset-4" href={reserveHref(castle.slug, availability.suggestion)}>
                {nl.castle.reserveSuggestion(availability.suggestion.start, availability.suggestion.end)}
              </Link>
            ) : (
              nl.castle.dayFull
            )}
          </AlertDescription>
        </Alert>
      )}

      <form ref={formRef} action={formAction} onSubmit={onSubmit} noValidate className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <input type="hidden" name="castleSlug" value={castle.slug} />
        <input type="hidden" name="date" value={slot.date} />
        <input type="hidden" name="start" value={slot.start} />
        <input type="hidden" name="end" value={slot.end} />
        <input type="hidden" name="delivery" value={String(values.delivery)} />
        <input type="hidden" name="needsGenerator" value={String(values.needsGenerator)} />
        <input type="hidden" name="setupOption" value={effectiveSetup} />
        {/* Honeypot for bots; hidden from people and assistive tech. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        <div className="grid scroll-mt-20 gap-6" ref={messageRef}>
          {state.status === "taken" && <TakenAlert state={state} castle={castle} slot={slot} />}
          {(state.status === "limit" || state.status === "error" || state.status === "unknownCastle") && (
            <Alert variant="destructive">
              <AlertTriangle aria-hidden="true" />
              <AlertTitle>
                {state.status === "limit"
                  ? nl.form.serverErrors.limit(businessRules.maxOpenReservationsPerEmail)
                  : state.status === "unknownCastle"
                    ? nl.form.serverErrors.castleUnknown
                    : nl.form.serverErrors.generic}
              </AlertTitle>
            </Alert>
          )}

          <Section title={nl.form.sections.contact}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="customerName" label={nl.form.name} error={errorFor("customerName")} className="sm:col-span-2">
                <Input {...inputProps("customerName")} autoComplete="name" />
              </Field>
              <Field id="email" label={nl.form.email} error={errorFor("email")} hint={nl.form.emailHint}>
                <Input {...inputProps("email")} type="email" inputMode="email" autoComplete="email" />
              </Field>
              <Field id="phone" label={nl.form.phone} error={errorFor("phone")}>
                <Input {...inputProps("phone")} type="tel" inputMode="tel" autoComplete="tel" />
              </Field>
            </div>
          </Section>

          <Section title={nl.form.sections.address}>
            <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
              <Field id="street" label={nl.form.street} error={errorFor("street")} className="sm:col-span-2">
                <Input {...inputProps("street")} autoComplete="address-line1" />
              </Field>
              <Field
                id="postcode"
                label={nl.form.postcode}
                error={errorFor("postcode")}
              >
                <Input
                  {...inputProps("postcode")}
                  autoComplete="postal-code"
                  autoCapitalize="characters"
                  placeholder="2288 JA"
                  onBlur={checkPostcode}
                />
              </Field>
              <Field id="city" label={nl.form.city} error={errorFor("city")}>
                <Input {...inputProps("city")} autoComplete="address-level2" />
              </Field>
            </div>
            <PostcodeNotice state={postcode} delivery={values.delivery} />
          </Section>

          <Section title={nl.form.sections.options}>
            <div className="grid gap-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Label htmlFor="delivery-switch" className="flex items-center gap-1.5">
                    <Truck className="size-4 text-muted-foreground" aria-hidden="true" />
                    {nl.form.delivery}
                  </Label>
                  {!values.delivery && <p className="mt-1 text-sm text-muted-foreground">{nl.form.deliveryHint}</p>}
                </div>
                <Switch id="delivery-switch" checked={values.delivery} onCheckedChange={(v) => set("delivery", v)} />
              </div>

              {values.delivery && (
                <div className="grid gap-2">
                  <p className="text-sm font-medium" id="setup-label">
                    {nl.form.setup}
                  </p>
                  <RadioGroup
                    aria-labelledby="setup-label"
                    value={values.setupOption}
                    onValueChange={(v) => set("setupOption", v as SetupOption)}
                    className="grid gap-2 sm:grid-cols-3"
                  >
                    {SETUP_OPTIONS.map((option) => {
                      const cents = setupPriceCents(castle, option);
                      return (
                        <Label
                          key={option}
                          htmlFor={`setup-${option}`}
                          className={cn(
                            "flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 font-normal transition-colors",
                            values.setupOption === option ? "border-brand-green-strong bg-brand-green-soft" : "hover:bg-muted",
                          )}
                        >
                          <span className="flex w-full items-center justify-between gap-2">
                            <span className="font-medium">{nl.form.setupOptions[option].label}</span>
                            <RadioGroupItem id={`setup-${option}`} value={option} />
                          </span>
                          <span className="text-xs text-muted-foreground">{nl.form.setupOptions[option].hint}</span>
                          <span className="text-sm font-medium tabular-nums">{cents === 0 ? nl.price.free : formatEuro(cents)}</span>
                        </Label>
                      );
                    })}
                  </RadioGroup>
                </div>
              )}

              <div className="flex items-start justify-between gap-4 border-t pt-5">
                <div>
                  <Label htmlFor="generator-switch">
                    {nl.form.generator} (+{formatEuro(businessRules.generatorCents)})
                  </Label>
                  <p className="mt-1 text-sm text-muted-foreground">{nl.form.generatorHint}</p>
                </div>
                <Switch id="generator-switch" checked={values.needsGenerator} onCheckedChange={(v) => set("needsGenerator", v)} />
              </div>
            </div>
          </Section>

          <Section title={nl.form.sections.notes}>
            <Field id="notes" label={nl.form.notes} error={errorFor("notes")}>
              <Textarea {...inputProps("notes")} className="min-h-24 text-base sm:text-sm" placeholder={nl.form.notesPlaceholder} maxLength={1000} />
            </Field>
          </Section>
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-20">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <CastlePhoto src={castle.imageUrl} name={castle.name} sizes="(min-width: 1024px) 360px, 100vw" priority />
            <div className="grid gap-4 p-4">
              <div>
                <p className="text-lg font-semibold">{castle.name}</p>
                <p className="text-sm text-muted-foreground">{nl.categories[castle.category]}</p>
              </div>
              <div className="grid gap-1 rounded-xl bg-secondary p-3 text-sm">
                <p className="flex items-center gap-2 font-medium">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  <span className="first-letter:uppercase">{nl.date.long(slot.date)}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="size-4" aria-hidden="true" />
                  {nl.date.timeRange(slot.start, slot.end)}
                </p>
                <Link
                  href={`/?${slotSearchParams(slot)}`}
                  className="mt-1 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  {nl.form.changeSlot}
                </Link>
              </div>
              <CastleSpecs castle={castle} detailed />
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-4 shadow-sm">
            <h2 className="mb-3 font-semibold">{nl.price.heading}</h2>
            <PriceSummaryTable price={price} />
            <p className="mt-3 text-xs text-muted-foreground">{nl.price.note}</p>
            {hasAnyError && (
              <p role="alert" className="mt-4 text-sm font-medium text-destructive">
                {nl.form.errors.formInvalid}
              </p>
            )}
            <Button type="submit" variant="brand" size="xl" className="mt-4 w-full" disabled={pending || slotTaken}>
              {pending ? (
                <>
                  <Loader2 className="animate-spin" data-icon="inline-start" aria-hidden="true" />
                  {nl.form.submitting}
                </>
              ) : (
                nl.form.submit
              )}
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">{nl.form.disclaimer}</p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function PostcodeNotice({ state, delivery }: { state: PostcodeState; delivery: boolean }) {
  if (!delivery || state.status === "idle") return null;
  if (state.status === "checking") {
    return (
      <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground" aria-live="polite">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        {nl.form.postcodeChecking}
      </p>
    );
  }
  const km = Math.round(state.result.distanceKm);
  return state.result.withinRadius ? (
    <p className="mt-3 flex items-center gap-1.5 text-sm text-brand-green-strong" aria-live="polite">
      <MapPin className="size-4" aria-hidden="true" />
      {nl.form.postcodeWithin(km)}
    </p>
  ) : (
    <Alert className="mt-3 border-amber-300 bg-amber-50 text-amber-900" aria-live="polite">
      <AlertTriangle aria-hidden="true" />
      <AlertDescription className="text-amber-900">{nl.form.postcodeOutside(km, businessRules.deliveryRadiusKm)}</AlertDescription>
    </Alert>
  );
}

function TakenAlert({
  state,
  castle,
  slot,
}: {
  state: Extract<ReservationActionState, { status: "taken" }>;
  castle: CastleView;
  slot: Slot;
}) {
  const hasAlternatives = state.suggestion || state.otherCastles.length > 0;
  return (
    <Alert variant="destructive" className="border-destructive/40">
      <AlertTriangle aria-hidden="true" />
      <AlertTitle>{nl.form.serverErrors.taken}</AlertTitle>
      {hasAlternatives && (
        <AlertDescription>
          <p>{nl.form.serverErrors.takenAlternatives}</p>
          <ul className="mt-2 grid gap-1">
            {state.suggestion && (
              <li>
                <Link className="font-medium text-foreground underline underline-offset-4" href={reserveHref(castle.slug, state.suggestion)}>
                  {nl.form.serverErrors.sameCastleOtherTime(state.suggestion.start, state.suggestion.end)}
                </Link>
              </li>
            )}
            {state.otherCastles.map((c) => (
              <li key={c.slug}>
                <Link className="font-medium text-foreground underline underline-offset-4" href={reserveHref(c.slug, slot)}>
                  {c.name}, {nl.date.timeRange(slot.start, slot.end)}
                </Link>
              </li>
            ))}
          </ul>
        </AlertDescription>
      )}
    </Alert>
  );
}
