"use client";

import { useRouter } from "next/navigation";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { adminCopy } from "@/app/beheer/_lib/copy";

/**
 * Side panel with one reservation. Open state lives in the URL (?reservering=REF), so a
 * detail view can be shared or reloaded; closing navigates back to the URL without it.
 */
export function DetailSheet({
  closeHref,
  title,
  description,
  children,
}: {
  closeHref: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <Sheet open onOpenChange={(open) => !open && router.push(closeHref, { scroll: false })}>
      <SheetContent side="right" showCloseButton={false} className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b pr-12">
          <SheetTitle className="font-mono text-lg font-semibold tracking-wide">{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <SheetClose asChild>
          <Button variant="ghost" size="icon-sm" className="absolute top-3 right-3">
            <XIcon />
            <span className="sr-only">{adminCopy.details.close}</span>
          </Button>
        </SheetClose>
        {children}
      </SheetContent>
    </Sheet>
  );
}
