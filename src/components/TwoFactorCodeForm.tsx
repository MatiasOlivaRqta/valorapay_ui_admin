"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { TextInput } from "./TextInput";
import { PrimaryButton } from "./PrimaryButton";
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
          className="text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-primary"
        >
          Continue to administration
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {qrCode && (
        <div className="mx-auto w-fit max-w-full rounded-2xl bg-white p-4">
          <Image
            src={qrCode}
            alt="QR code to scan with your authenticator app"
            width={256}
            height={256}
            unoptimized
            className="h-auto max-w-full"
          />
        </div>
      )}
      <TextInput
        key={recoveryCodeMode ? "recovery" : "authenticator"}
        id="code"
        label={recoveryCodeMode ? "Recovery code" : "Authentication code"}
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
        error={codeError}
      />
      {state.formError && (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError}
        </p>
      )}
      <PrimaryButton type="submit" pending={pending} pendingLabel="Verifying…">
        Verify
      </PrimaryButton>
      {allowRecoveryCode && (
        <p className="flex flex-wrap items-center justify-center gap-x-1 text-center text-sm text-muted-foreground">
          {recoveryCodeMode ? "Have your phone?" : "Lost your phone?"}
          <button
            type="button"
            disabled={pending}
            onClick={() => setUseRecoveryCode(!useRecoveryCode)}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-2 font-medium text-primary transition-colors duration-150 hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait motion-reduce:transition-none"
          >
            {recoveryCodeMode
              ? "Use your authenticator app"
              : "Use a recovery code"}
          </button>
        </p>
      )}
    </form>
  );
}
