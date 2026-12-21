import { nl } from "@/i18n/nl";
import { cn } from "@/lib/utils";

/**
 * Our own logo mark: a shield (a nod to the shield shape SBG uses) with a stylised bouncy castle
 * inside: two domed turrets, a puffy crenellated wall and an arched entrance. Deliberately no letters,
 * stripes or monogram, so it is not a copy of SBG's logo.
 *
 * The white shield with a navy outline reads on both the navy header and light backgrounds.
 * `src/app/icon.svg` (the favicon) uses the same shapes with fixed colours; keep the two in step.
 */
export function BrandMark({
  className,
  decorative = false,
}: {
  className?: string;
  /** Set when text next to the mark already names the site (e.g. the header link). */
  decorative?: boolean;
}) {
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": nl.brand.markLabel };
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)} {...a11y}>
      <path d={SHIELD} className="fill-white stroke-brand-navy" strokeWidth={2} strokeLinejoin="round" />
      <path d={CASTLE} className="fill-brand-green" />
      <path d={ENTRANCE} className="fill-brand-navy" />
    </svg>
  );
}

const SHIELD = "M16 2.75 26.5 6v8.5c0 6.75-4.5 11.5-10.5 14.25C10 26 5.5 21.25 5.5 14.5V6z";
/** Two domed turrets with a puffy, crenellated wall between them: one silhouette, so it stays legible at 16 px. */
const CASTLE =
  "M9.25 21V10.25a2.25 2.25 0 0 1 4.5 0V13a1.125 1.125 0 0 1 2.25 0 1.125 1.125 0 0 1 2.25 0v-2.75a2.25 2.25 0 0 1 4.5 0V21a1.75 1.75 0 0 1-1.75 1.75H11A1.75 1.75 0 0 1 9.25 21z";
const ENTRANCE = "M14.25 22.75V19a1.75 1.75 0 0 1 3.5 0v3.75z";
