import { Suspense } from "react";
import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logout } from "@/app/beheer/actions";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { AdminNav } from "@/app/beheer/_components/admin-nav";
import { KpiRow, KpiRowSkeleton } from "@/app/beheer/_components/kpi-row";

export const metadata: Metadata = { title: adminCopy.meta.title };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">{adminCopy.nav.title}</h1>
          <AdminNav />
        </div>
        <form action={logout}>
          <Button type="submit" variant="ghost" size="sm">
            <LogOut aria-hidden="true" />
            {adminCopy.nav.logout}
          </Button>
        </form>
      </div>
      <Suspense fallback={<KpiRowSkeleton />}>
        <KpiRow />
      </Suspense>
      <div className="mt-6">{children}</div>
      <p className="mt-10 text-xs text-muted-foreground">{adminCopy.nav.demo}</p>
    </div>
  );
}
