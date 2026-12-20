"use client";

import { useActionState, useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cancelAction, confirmAction, type StatusActionState } from "@/app/beheer/actions";
import { adminCopy, type ReservationStatus } from "@/app/beheer/_lib/copy";
import { cn } from "@/lib/utils";

const idle: StatusActionState = { status: "idle" };

function feedback(state: StatusActionState): { text: string; tone: "ok" | "error" } | null {
  switch (state.status) {
    case "done":
      return {
        text: state.change === "confirmed" ? adminCopy.actions.confirmed(state.reference) : adminCopy.actions.cancelled(state.reference),
        tone: "ok",
      };
    case "conflict":
      return { text: adminCopy.actions.conflict, tone: "error" };
    case "error":
      return { text: adminCopy.actions.error, tone: "error" };
    default:
      return null;
  }
}

/**
 * Bevestigen / Annuleren for one reservation. Cancelling asks for a second click, so a slip
 * of the mouse in a long list cannot cancel a customer's party.
 */
export function StatusActions({
  id,
  status,
  size = "sm",
  className,
}: {
  id: string;
  status: ReservationStatus;
  size?: "sm" | "default";
  className?: string;
}) {
  const [confirmState, confirm, confirming] = useActionState(confirmAction, idle);
  const [cancelState, cancel, cancelling] = useActionState(cancelAction, idle);
  const [askCancel, setAskCancel] = useState(false);
  const [last, setLast] = useState<"confirm" | "cancel" | null>(null);
  const busy = confirming || cancelling;
  const message = last === "confirm" ? feedback(confirmState) : last === "cancel" ? feedback(cancelState) : null;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-wrap items-center gap-1.5">
        {status === "requested" && !askCancel && (
          <form action={confirm} onSubmit={() => setLast("confirm")}>
            <input type="hidden" name="id" value={id} />
            <Button type="submit" variant="brand" size={size} disabled={busy}>
              <Check aria-hidden="true" />
              {confirming ? adminCopy.actions.confirming : adminCopy.actions.confirm}
            </Button>
          </form>
        )}
        {status !== "cancelled" &&
          (askCancel ? (
            <form
              action={cancel}
              className="flex items-center gap-1.5"
              onSubmit={() => {
                setLast("cancel");
                setAskCancel(false);
              }}
            >
              <input type="hidden" name="id" value={id} />
              <Button type="submit" variant="destructive" size={size} disabled={busy} autoFocus>
                {adminCopy.actions.cancelSure}
              </Button>
              <Button type="button" variant="ghost" size={size} onClick={() => setAskCancel(false)}>
                {adminCopy.actions.cancelKeep}
              </Button>
            </form>
          ) : (
            <Button type="button" variant="outline" size={size} disabled={busy} onClick={() => setAskCancel(true)}>
              <X aria-hidden="true" />
              {cancelling ? adminCopy.actions.cancelling : adminCopy.actions.cancel}
            </Button>
          ))}
      </div>
      <p aria-live="polite" className={cn("text-xs", message?.tone === "error" ? "text-destructive" : "text-brand-green-strong")}>
        {message?.text}
      </p>
    </div>
  );
}
