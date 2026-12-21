"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange, Inbox, MapPinned } from "lucide-react";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { cn } from "@/lib/utils";

const items = [
  { href: "/beheer", label: adminCopy.nav.planning, icon: CalendarRange },
  { href: "/beheer/aanvragen", label: adminCopy.nav.requests, icon: Inbox },
  { href: "/beheer/kaart", label: adminCopy.nav.map, icon: MapPinned },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label={adminCopy.nav.title} className="flex rounded-lg bg-muted p-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/beheer" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm sm:px-3 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              active && "bg-card text-foreground shadow-sm",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
