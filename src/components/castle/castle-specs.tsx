import { Baby, Maximize2, Move, Users } from "lucide-react";
import { nl } from "@/i18n/nl";
import type { CastleView } from "@/server/catalogue";
import { cn } from "@/lib/utils";

const m = (n: number) => n.toLocaleString("nl-NL", { maximumFractionDigits: 1 });

/** "5 × 4 m" */
export function dimensions(length: number, width: number): string {
  return `${m(length)} × ${m(width)} m`;
}

/** Key facts for choosing a castle, as a compact definition list. */
export function CastleSpecs({ castle, detailed = false, className }: { castle: CastleView; detailed?: boolean; className?: string }) {
  const rows: { icon?: React.ElementType; label: string; value: string }[] = [
    { icon: Maximize2, label: nl.castle.dimensions, value: dimensions(castle.lengthM, castle.widthM) },
    { icon: Move, label: nl.castle.space, value: dimensions(castle.spaceLengthM, castle.spaceWidthM) },
    { icon: Users, label: nl.castle.users, value: nl.castle.usersValue(castle.maxUsers) },
    { icon: Baby, label: nl.castle.age, value: nl.castle.ageValue(castle.minAge) },
  ];
  if (detailed) {
    if (castle.heightM) rows.push({ label: nl.castle.height, value: `${m(castle.heightM)} m` });
    rows.push({ label: nl.castle.passage, value: `${m(castle.minPassageM)} m` });
    rows.push({ label: nl.castle.blower, value: castle.blower }, { label: nl.castle.power, value: castle.powerRequirement });
  }

  return (
    <dl className={cn("grid grid-cols-2 gap-x-4 gap-y-2 text-sm", className)}>
      {rows.map(({ icon: Icon, label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="flex items-center gap-1 text-xs text-muted-foreground">
            {Icon && <Icon className="size-3.5" aria-hidden="true" />}
            {label}
          </dt>
          <dd className="font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
