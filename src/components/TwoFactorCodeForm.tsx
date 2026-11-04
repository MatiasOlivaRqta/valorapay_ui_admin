"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { RecoveryCodesList } from "./RecoveryCodesList";

export type TwoFactorCodeFormState = {
  fieldErrors?: {
    code?: string[];
  };
  formError?: string;
  recoveryCodes?: string[];
};

type TwoFactorCodeFormProps = {
  action: (
    prevState: TwoFactorCodeFormState,
    formData: FormData,
  ) => Promise<TwoFactorCodeFormState>;
  qrCode?: string;
  allowRecoveryCode?: boolean;
  setupComplete?: boolean;
};

const INITIAL_STATE: TwoFactorCodeFormState = {};
const INPUT_CLASS_NAME =
  "h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive";

export function TwoFactorCodeForm({
  action,
  qrCode,
  allowRecoveryCode = false,
  setupComplete = false,
}: TwoFactorCodeFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const [useRecoveryCode, setUseRecoveryCode] = useState(false);
  const recoveryCodeMode = allowRecoveryCode && useRecoveryCode;
  const codeError = state.fieldErrors?.code?.join(" ");

  if (state.recoveryCodes) {
    return <RecoveryCodesList codes={state.recoveryCodes} />;
  }

  if (setupComplete) {
    return (
      <div className="space-y-6">
        <p className="text-sm leading-6 text-muted-foreground">
          Two-factor authentication is already set up. Recovery codes are only
          shown once, immediately after setup.
        </p>
        <Link
          href="/"
          className="text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-foreground"
        >
          Continue to administration
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {qrCode && (
        <Image
          src={qrCode}
          alt="QR code to scan with your authenticator app"
          width={256}
          height={256}
          unoptimized
        />
      )}
      <div className="space-y-2">
        <label
          htmlFor="code"
          className="block text-sm font-medium tracking-wide"
        >
          {recoveryCodeMode ? "Recovery code" : "Authentication code"}
        </label>
        <input
          key={recoveryCodeMode ? "recovery" : "authenticator"}
          id="code"
          name="code"
          type="text"
          inputMode={recoveryCodeMode ? "text" : "numeric"}
          autoComplete={recoveryCodeMode ? "off" : "one-time-code"}
          autoCapitalize="none"
          spellCheck={false}
          placeholder={recoveryCodeMode ? "xxxxx-xxxxx" : undefined}
          pattern={recoveryCodeMode ? "[a-z0-9]{5}-[a-z0-9]{5}" : "\\d{6}"}
          maxLength={recoveryCodeMode ? 11 : 6}
          required
          aria-invalid={Boolean(codeError)}
          aria-describedby={codeError ? "code-error" : undefined}
          className={INPUT_CLASS_NAME}
        />
        {codeError && (
          <p
            id="code-error"
            className="text-sm text-destructive"
            aria-live="polite"
          >
            {codeError}
          </p>
        )}
      </div>
      {allowRecoveryCode && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setUseRecoveryCode(!useRecoveryCode)}
          className="cursor-pointer text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-foreground disabled:cursor-wait"
        >
          {recoveryCodeMode
            ? "Use your authenticator app"
            : "Use a recovery code"}
        </button>
      )}
      {state.formError && (
        <p
          role="alert"
          className="rounded-md border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="h-11 w-full cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait motion-reduce:transition-none"
      >
        {pending ? "Verifying…" : "Verify"}
      </button>
    </form>
  );
}
