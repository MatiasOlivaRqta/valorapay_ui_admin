"use client";

import { useActionState } from "react";
import { TextInput } from "./TextInput";
import { PrimaryButton } from "./PrimaryButton";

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

export function LoginForm({ action, notice }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const emailError = state.fieldErrors?.email?.join(" ");
  const passwordError = state.fieldErrors?.password?.join(" ");

  return (
    <form action={formAction} className="space-y-6">
      <TextInput
        id="email"
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email}
        error={emailError}
      />

      <TextInput
        id="password"
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={passwordError}
      />

      {(state.formError ?? notice) && (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError ?? notice}
        </p>
      )}

      <PrimaryButton type="submit" pending={pending} pendingLabel="Signing in…">
        Sign in
      </PrimaryButton>
    </form>
  );
}
