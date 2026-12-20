import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { adminCopy } from "@/app/beheer/_lib/copy";

/** Previous / next, quick picks and a date field (plain GET form, works without JavaScript). */
export function DateNav({
  action,
  date,
  previousHref,
  nextHref,
  previousLabel,
  nextLabel,
  quickLinks,
  hidden,
}: {
  action: string;
  date: string;
  previousHref: string;
  nextHref: string;
  previousLabel: string;
  nextLabel: string;
  quickLinks: { label: string; href: string; active: boolean }[];
  hidden?: Record<string, string>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center">
        <Button asChild variant="outline" size="icon" className="rounded-r-none">
          <Link href={previousHref} aria-label={previousLabel} title={previousLabel}>
            <ChevronLeft />
          </Link>
        </Button>
        <Button asChild variant="outline" size="icon" className="-ml-px rounded-l-none">
          <Link href={nextHref} aria-label={nextLabel} title={nextLabel}>
            <ChevronRight />
          </Link>
        </Button>
      </div>
      {quickLinks.map((q) => (
        <Button key={q.label} asChild variant="outline" size="default" className={cn(q.active && "border-brand-green bg-brand-green-soft")}>
          <Link href={q.href} aria-current={q.active ? "date" : undefined}>
            {q.label}
          </Link>
        </Button>
      ))}
      <form action={action} className="flex items-center gap-1.5">
        {Object.entries(hidden ?? {}).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <label htmlFor="admin-date" className="sr-only">
          {adminCopy.planning.goTo}
        </label>
        <Input id="admin-date" type="date" name="datum" defaultValue={date} key={date} className="w-auto" required />
        <Button type="submit" variant="secondary">
          {adminCopy.planning.show}
        </Button>
      </form>
    </div>
  );
}
