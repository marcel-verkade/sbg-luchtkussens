import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { adminConfigured, isAdmin } from "@/app/beheer/_lib/auth";
import { adminCopy } from "@/app/beheer/_lib/copy";
import { LoginForm } from "@/app/beheer/_components/login-form";

export const metadata: Metadata = { title: adminCopy.meta.title };

/** Already logged in? Then straight to the planning. */
async function LoginGate() {
  if (await isAdmin()) redirect("/beheer");
  return <LoginForm configured={adminConfigured()} />;
}

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-6xl justify-center px-4 py-16 sm:px-6 sm:py-24">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex size-11 items-center justify-center rounded-xl bg-brand-navy text-white">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold tracking-tight">{adminCopy.login.title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{adminCopy.login.lead}</p>
        <Suspense fallback={<div className="mt-6 h-[124px]" />}>
          <LoginGate />
        </Suspense>
        <Link href="/" className="mt-6 inline-block text-sm text-muted-foreground underline-offset-4 hover:underline">
          {adminCopy.login.back}
        </Link>
      </div>
    </div>
  );
}
