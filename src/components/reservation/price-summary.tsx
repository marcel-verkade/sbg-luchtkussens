import { businessRules } from "@/config/business-rules";
import { nl } from "@/i18n/nl";
import { formatEuro, type PriceSummary } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function PriceSummaryTable({ price, className }: { price: PriceSummary; className?: string }) {
  return (
    <div className={cn("text-sm", className)}>
      <dl className="grid gap-1.5">
        {price.lines.map((line) => (
          <div key={line.kind} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{nl.price.lines[line.kind]}</dt>
            <dd className="tabular-nums">{line.cents === 0 ? nl.price.free : formatEuro(line.cents)}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between gap-4 border-t pt-2">
          <dt>{nl.price.subtotal}</dt>
          <dd className="tabular-nums">{formatEuro(price.subtotalCents)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{nl.price.vat(Math.round(businessRules.vatRate * 100))}</dt>
          <dd className="tabular-nums">{formatEuro(price.vatCents)}</dd>
        </div>
        <div className="mt-1 flex justify-between gap-4 border-t pt-2 text-base font-semibold">
          <dt>{nl.price.total}</dt>
          <dd className="tabular-nums">{formatEuro(price.totalCents)}</dd>
        </div>
      </dl>
    </div>
  );
}
