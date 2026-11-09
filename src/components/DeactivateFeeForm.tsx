"use client";

import { cloneElement, useActionState } from "react";
import type { AriaAttributes, ReactElement } from "react";

export type DeactivateFeeFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

type DeactivateFeeFormProps = {
  action: (prevState: DeactivateFeeFormState, formData: FormData) => Promise<DeactivateFeeFormState>;
};

const INITIAL_STATE: DeactivateFeeFormState = {};
const INPUT_CLASS_NAME =
  "h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive";

function Field({
  label,
  name,
  errors,
  children,
}: {
  label: string;
  name: string;
  errors?: string[];
  children: ReactElement<AriaAttributes>;
}) {
  const error = errors?.join(" ");

  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium tracking-wide">
        {label}
      </label>
      {cloneElement(children, {
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? `${name}-error` : undefined,
      })}
      {error && (
        <p id={`${name}-error`} className="text-sm text-destructive" aria-live="polite">
          {error}
        </p>
      )}
    </div>
  );
}

export function DeactivateFeeForm({ action }: DeactivateFeeFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);

  return (
    <section aria-labelledby="deactivate-fee-heading" className="mt-10 space-y-6 border-t border-border pt-8">
      <h2 id="deactivate-fee-heading" className="font-display text-2xl font-semibold">
        Deactivate fee
      </h2>
      <form action={formAction} className="space-y-6">
        <Field label="Authenticator code" name="deactivate-code" errors={state.fieldErrors?.code}>
          <input
            key={state.values?.code}
            id="deactivate-code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            defaultValue={state.values?.code ?? ""}
            required
            className={INPUT_CLASS_NAME}
          />
        </Field>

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
          Deactivate fee
        </button>
      </form>
    </section>
  );
}
