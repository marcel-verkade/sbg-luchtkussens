/**
 * The reservation request as the customer submits it. One Zod schema, used by the form
 * (instant feedback) and by the server action (the actual guard).
 */
import { z } from "zod";
import { nl } from "@/i18n/nl";
import { slotIssue } from "@/lib/availability";
import { SETUP_OPTIONS, type PriceSummary } from "@/lib/pricing";

const e = nl.form.errors;

/** "2288ja" / "2288 JA" → "2288 JA" */
export function normalizePostcode(value: string): string {
  const compact = value.replace(/\s+/g, "").toUpperCase();
  return /^\d{4}[A-Z]{2}$/.test(compact) ? `${compact.slice(0, 4)} ${compact.slice(4)}` : value.trim();
}

const checkbox = z.preprocess((v) => v === true || v === "on" || v === "true", z.boolean());

export const reservationFormSchema = z
  .object({
    castleSlug: z.string().trim().min(1),
    date: z.string().trim(),
    start: z.string().trim(),
    end: z.string().trim(),

    customerName: z.string().trim().min(2, e.name).max(120, e.name),
    email: z.string().trim().toLowerCase().pipe(z.email(e.email)).pipe(z.string().max(200, e.email)),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d\s\-()]+$/, e.phone)
      .refine((v) => {
        const digits = v.replace(/\D/g, "").length;
        return digits >= 10 && digits <= 15;
      }, e.phone),

    street: z.string().trim().min(3, e.street).max(160, e.street),
    postcode: z
      .string()
      .trim()
      .transform(normalizePostcode)
      .pipe(z.string().regex(/^[1-9]\d{3} [A-Z]{2}$/, e.postcode)),
    city: z.string().trim().min(2, e.city).max(80, e.city),

    setupOption: z.enum(SETUP_OPTIONS, e.setup),
    needsGenerator: checkbox,
    delivery: checkbox,
    notes: z
      .string()
      .trim()
      .max(1000, e.notes)
      .optional()
      .transform((v) => (v ? v : undefined)),
  })
  .superRefine((value, ctx) => {
    const issue = slotIssue(value);
    if (issue) ctx.addIssue({ code: "custom", message: nl.slot.issues[issue], path: ["date"] });
  })
  // Collecting the castle yourself means building it up yourself too.
  .transform((value) => (value.delivery ? value : { ...value, setupOption: "self" as const }));

export type ReservationFormInput = z.input<typeof reservationFormSchema>;
export type ReservationRequest = z.output<typeof reservationFormSchema>;
export type ReservationField = keyof ReservationFormInput;
export type FieldErrors = Partial<Record<ReservationField, string>>;

// ── Server action result (serialisable; shaped for the UI, never raw DB rows) ──

export interface ReservationConfirmation {
  reference: string;
  castleName: string;
  castleImageUrl: string;
  date: string;
  start: string;
  end: string;
  email: string;
  delivery: boolean;
  setupOption: ReservationRequest["setupOption"];
  needsGenerator: boolean;
  price: PriceSummary;
  manageUrl: string;
}

export interface AlternativeCastle {
  slug: string;
  name: string;
}

export type ReservationActionState =
  | { status: "idle" }
  | { status: "invalid"; errors: FieldErrors }
  | {
      status: "taken";
      /** Same castle at the nearest free time that day, if any. */
      suggestion: { date: string; start: string; end: string } | null;
      /** Other castles that are free for the requested slot. */
      otherCastles: AlternativeCastle[];
    }
  | { status: "limit" }
  | { status: "unknownCastle" }
  | { status: "error" }
  | { status: "success"; confirmation: ReservationConfirmation };

/** First error message per field, for display next to the inputs. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as ReservationField | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
