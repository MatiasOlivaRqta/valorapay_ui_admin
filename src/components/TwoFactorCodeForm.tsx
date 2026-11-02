"use client";

import Image from "next/image";
import { useActionState } from "react";

export type TwoFactorCodeFormState = {
  fieldErrors?: {
    code?: string[];
  };
  formError?: string;
};

type TwoFactorCodeFormProps = {
  action: (
    prevState: TwoFactorCodeFormState,
    formData: FormData,
  ) => Promise<TwoFactorCodeFormState>;
  qrCode?: string;
};

const INITIAL_STATE: TwoFactorCodeFormState = {};
const INPUT_CLASS_NAME =
  "h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive";

export function TwoFactorCodeForm({ action, qrCode }: TwoFactorCodeFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const codeError = state.fieldErrors?.code?.join(" ");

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
          Authentication code
        </label>
        <input
          id="code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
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
