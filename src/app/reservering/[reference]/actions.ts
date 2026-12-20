"use server";

import { redirect } from "next/navigation";
import { sendReservationCancelled, sendReservationMoved } from "@/lib/email";
import { manageNl } from "@/lib/email/messages.nl";
import { businessRules } from "@/config/business-rules";
import {
  busyWindows,
  cancelReservation,
  findManagedReservation,
  managePolicy,
  moveInputSchema,
  moveReservation,
  type BusyWindow,
  type ManageError,
} from "@/server/manage";

/*
 * Server Actions for the manage page. Each one re-checks the token itself:
 * Server Actions are reachable by direct POST, the page having shown a button proves nothing.
 */

export type ActionState = { status: "idle" } | { status: "error"; message: string };

/** After a change, reload the page with a `done` flag so the success notice survives the re-render. */
function doneUrl(reference: string, token: string, done: "cancelled" | "moved"): string {
  return `/reservering/${encodeURIComponent(reference)}?token=${encodeURIComponent(token)}&done=${done}`;
}

function errorMessage(error: ManageError): string {
  if (error === "invalidTime") {
    return manageNl.errors.invalidTime(
      businessRules.openingTime,
      businessRules.closingTime,
      businessRules.minDurationMinutes / 60,
    );
  }
  return manageNl.errors[error];
}

function credentials(formData: FormData) {
  return { reference: String(formData.get("reference") ?? ""), token: String(formData.get("token") ?? "") };
}

export async function cancelAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { reference, token } = credentials(formData);
  try {
    const managed = await findManagedReservation(reference, token);
    if (!managed) return { status: "error", message: manageNl.errors.notAllowed };

    const result = await cancelReservation(managed);
    if (!result.ok) return { status: "error", message: errorMessage(result.error) };

    await sendReservationCancelled({ reservation: result.reservation, castle: managed.castle });
  } catch (err) {
    console.error("[manage] cancel failed", err);
    return { status: "error", message: manageNl.errors.generic };
  }
  redirect(doneUrl(reference, token, "cancelled"));
}

export async function moveAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { reference, token } = credentials(formData);
  const parsed = moveInputSchema.safeParse({
    date: formData.get("date"),
    start: formData.get("start"),
    end: formData.get("end"),
  });
  if (!parsed.success) return { status: "error", message: manageNl.errors.invalidDate };

  try {
    const managed = await findManagedReservation(reference, token);
    if (!managed) return { status: "error", message: manageNl.errors.notAllowed };

    const result = await moveReservation(managed, parsed.data);
    if (!result.ok) return { status: "error", message: errorMessage(result.error) };

    await sendReservationMoved({
      reservation: result.reservation,
      castle: managed.castle,
      manageToken: token,
      previous: result.previous,
    });
  } catch (err) {
    console.error("[manage] move failed", err);
    return { status: "error", message: manageNl.errors.generic };
  }
  redirect(doneUrl(reference, token, "moved"));
}

/** Busy times for the castle on `date`, for the move form. Null when the link is invalid or moving isn't allowed. */
export async function busyWindowsAction(reference: string, token: string, date: string): Promise<BusyWindow[] | null> {
  try {
    const managed = await findManagedReservation(reference, token);
    if (!managed || !managePolicy(managed.reservation).canMove) return null;
    return await busyWindows(managed, date);
  } catch (err) {
    console.error("[manage] busy windows failed", err);
    return null;
  }
}
