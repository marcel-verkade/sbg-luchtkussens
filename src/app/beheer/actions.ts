"use server";
/**
 * Server actions of the employee screens. Every action re-checks the admin session itself:
 * a page only showing the button is not a security boundary.
 */
import { setTimeout as sleep } from "node:timers/promises";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  adminConfigured,
  createSessionValue,
  isAdmin,
  passwordMatches,
  sessionCookieOptions,
} from "@/app/beheer/_lib/auth";
import { cancelReservation, confirmReservation } from "@/server/admin";

export type LoginState = { error?: "wrong" | "notConfigured" };

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "notConfigured" };
  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    // Slows down guessing a little; a real setup would rate-limit per IP.
    await sleep(600);
    return { error: "wrong" };
  }
  const { value, maxAge } = createSessionValue();
  (await cookies()).set(ADMIN_COOKIE, value, { ...sessionCookieOptions, maxAge });
  redirect("/beheer");
}

export async function logout(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: sessionCookieOptions.path });
  redirect("/beheer/login");
}

export type StatusActionState =
  | { status: "idle" }
  | { status: "done"; change: "confirmed" | "cancelled"; reference: string }
  | { status: "conflict" }
  | { status: "error" };

const idSchema = z.object({ id: z.uuid() });

async function changeStatus(formData: FormData, change: "confirmed" | "cancelled"): Promise<StatusActionState> {
  if (!(await isAdmin())) redirect("/beheer/login");
  const parsed = idSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) return { status: "error" };
  try {
    const result = change === "confirmed" ? await confirmReservation(parsed.data.id) : await cancelReservation(parsed.data.id);
    // Planning, lists, map and KPIs all read this data.
    revalidatePath("/beheer", "layout");
    if (!result.ok) return { status: "conflict" };

    // TODO(email): send the customer a "confirmed" / "cancelled" email here, once the email
    // branch (src/lib/email) is merged. Use `after()` so the mail never delays or fails this action.
    return { status: "done", change, reference: result.reference };
  } catch (err) {
    console.error(`[admin] status change to ${change} failed`, err);
    return { status: "error" };
  }
}

export async function confirmAction(_previous: StatusActionState, formData: FormData): Promise<StatusActionState> {
  return changeStatus(formData, "confirmed");
}

export async function cancelAction(_previous: StatusActionState, formData: FormData): Promise<StatusActionState> {
  return changeStatus(formData, "cancelled");
}
