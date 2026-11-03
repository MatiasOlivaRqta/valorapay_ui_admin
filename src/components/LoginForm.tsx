"use client";

import { useActionState } from "react";

export type LoginFormState = {
  email: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
  formError?: string;
};

type LoginFormProps = {
  notice?: string;
  action: (
    prevState: LoginFormState,
    formData: FormData,
  ) => Promise<LoginFormState>;
};

const INITIAL_STATE: LoginFormState = { email: "" };
const INPUT_CLASS_NAME =
  "h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive";

export function LoginForm({ action, notice }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const emailError = state.fieldErrors?.email?.join(" ");
  const passwordError = state.fieldErrors?.password?.join(" ");

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-sm font-medium tracking-wide"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? "email-error" : undefined}
          className={INPUT_CLASS_NAME}
        />
        {emailError && (
          <p
            id="email-error"
            className="text-sm text-destructive"
            aria-live="polite"
          >
            {emailError}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-medium tracking-wide"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? "password-error" : undefined}
          className={INPUT_CLASS_NAME}
        />
        {passwordError && (
          <p
            id="password-error"
            className="text-sm text-destructive"
            aria-live="polite"
          >
            {passwordError}
          </p>
        )}
      </div>

      {(state.formError ?? notice) && (
        <p
          role="alert"
          className="rounded-md border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError ?? notice}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="h-11 w-full cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait motion-reduce:transition-none"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
