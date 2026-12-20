/*
 * Class names for the manage page. Uses the site's brand tokens when present (UI workstream's
 * globals.css) with hex fallbacks, so the page looks right before and after the branches merge.
 * Kept local on purpose: swap for the shared shadcn/ui primitives once both branches are on main.
 */
export const ui = {
  navyBg: "bg-[var(--brand-navy,#1b2a4a)]",
  navyText: "text-[var(--brand-navy,#1b2a4a)]",
  card: "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm",
  muted: "text-slate-600",
  label: "text-sm text-slate-500",
  input:
    "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 shadow-sm outline-none focus-visible:border-[var(--brand-green-strong,#23843a)] focus-visible:ring-2 focus-visible:ring-[var(--brand-green,#3aa84c)]/40",
  buttonPrimary:
    "inline-flex items-center justify-center rounded-lg bg-[var(--brand-green-strong,#23843a)] px-4 py-2.5 font-semibold text-white shadow-sm transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-green-strong,#23843a)] disabled:cursor-not-allowed disabled:opacity-60",
  buttonDanger:
    "inline-flex items-center justify-center rounded-lg bg-red-700 px-4 py-2.5 font-semibold text-white shadow-sm transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60",
  buttonOutline:
    "inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-60",
  alertError: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800",
  alertSuccess: "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900",
  alertInfo: "rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900",
} as const;

export const statusBadge = {
  requested: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-red-100 text-red-900",
} as const;
