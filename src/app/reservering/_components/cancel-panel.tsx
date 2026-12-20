"use client";

import { useActionState, useState } from "react";
import { manageNl } from "@/lib/email/messages.nl";
import { cancelAction, type ActionState } from "../[reference]/actions";
import { ui } from "./ui";

const idle: ActionState = { status: "idle" };

export function CancelPanel({ reference, token }: { reference: string; token: string }) {
  const [state, formAction, pending] = useActionState(cancelAction, idle);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="space-y-3">
      <p className={ui.muted}>{manageNl.cancel.body}</p>
      {state.status === "error" && (
        <p role="alert" className={ui.alertError}>
          {state.message}
        </p>
      )}
      {confirming ? (
        <form action={formAction} className="space-y-3 rounded-lg border border-red-200 bg-red-50/60 p-4">
          <input type="hidden" name="reference" value={reference} />
          <input type="hidden" name="token" value={token} />
          <p className="font-medium text-red-900">{manageNl.cancel.confirm}</p>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={ui.buttonDanger} disabled={pending}>
              {manageNl.cancel.confirmButton}
            </button>
            <button type="button" className={ui.buttonOutline} onClick={() => setConfirming(false)} disabled={pending}>
              {manageNl.cancel.keep}
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className={ui.buttonOutline} onClick={() => setConfirming(true)}>
          {manageNl.cancel.button}
        </button>
      )}
    </div>
  );
}
