import { cn } from "@/lib/utils";
import { adminCopy, type ReservationStatus } from "@/app/beheer/_lib/copy";

/** One colour per status, used by badges, timeline blocks and map markers alike. */
export const statusStyles: Record<ReservationStatus, { badge: string; block: string; buffer: string; marker: string }> = {
  requested: {
    badge: "bg-amber-100 text-amber-900 ring-amber-300",
    block: "bg-amber-300 text-amber-950 ring-amber-500/60 hover:bg-amber-400",
    buffer: "bg-amber-200/60",
    marker: "#f59e0b",
  },
  confirmed: {
    badge: "bg-brand-green-soft text-brand-green-strong ring-brand-green/40",
    block: "bg-brand-green-strong text-white ring-brand-green-strong hover:bg-brand-green-strong/90",
    buffer: "bg-brand-green/25",
    marker: "#16a34a",
  },
  cancelled: {
    badge: "bg-muted text-muted-foreground ring-border line-through decoration-1",
    block: "bg-muted text-muted-foreground ring-border",
    buffer: "bg-muted/60",
    marker: "#94a3b8",
  },
};

export function StatusBadge({ status, className }: { status: ReservationStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        statusStyles[status].badge,
        className,
      )}
    >
      {adminCopy.status[status]}
    </span>
  );
}
