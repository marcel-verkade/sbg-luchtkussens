"use client";

import { useActionState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, type LoginState } from "@/app/beheer/actions";
import { adminCopy } from "@/app/beheer/_lib/copy";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const error = !configured || state.error === "notConfigured" ? adminCopy.login.notConfigured : state.error === "wrong" ? adminCopy.login.wrong : null;

  return (
    <form action={action} className="mt-6 grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="password">{adminCopy.login.password}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          disabled={!configured}
          aria-invalid={state.error === "wrong" || undefined}
          aria-describedby={error ? "login-error" : undefined}
          className="h-10"
        />
      </div>
      {error && (
        <p id="login-error" role="alert" className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <Button type="submit" variant="brand" size="xl" disabled={pending || !configured}>
        {pending ? adminCopy.login.submitting : adminCopy.login.submit}
      </Button>
    </form>
  );
}
