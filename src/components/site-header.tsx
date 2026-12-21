import Link from "next/link";
import { nl } from "@/i18n/nl";

/** Simple generic mark (a bouncy-castle silhouette), deliberately not SBG's logo. */
function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 shrink-0">
      <rect width="32" height="32" rx="8" className="fill-brand-green" />
      <path
        d="M7 24V13l3-3 3 3v-2l3-3 3 3v2l3-3 3 3v11z"
        className="fill-white"
      />
      <path d="M14 24v-4a2 2 0 0 1 4 0v4z" className="fill-brand-green" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-navy text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-md focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none">
          <Mark />
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{nl.brand.name}</span>
            <span className="block text-xs text-white/60">{nl.brand.by}</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/beheer"
            className="rounded-md px-1 text-xs font-medium text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none"
          >
            Beheer
          </Link>
          <span className="rounded-full border border-brand-green/50 bg-brand-green/15 px-2.5 py-0.5 text-xs font-medium text-brand-green">
            {nl.brand.demo}
          </span>
        </div>
      </div>
    </header>
  );
}
