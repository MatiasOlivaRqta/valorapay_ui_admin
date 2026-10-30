"use client";

import { useActionState } from "react";

export type LogOutFormState = {
  formError?: string;
};

type LogOutFormProps = {
  action: (
    prevState: LogOutFormState,
    formData: FormData,
  ) => Promise<LogOutFormState>;
};

const INITIAL_STATE: LogOutFormState = {};

export function LogOutForm({ action }: LogOutFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);

  return (
    <form action={formAction} className="relative shrink-0">
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="h-9 shrink-0 cursor-pointer rounded-md border border-border px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none"
      >
        {pending ? "Logging out…" : "Log out"}
      </button>
      {state.formError && (
        <p
          role="alert"
          className="absolute right-0 top-full z-10 mt-2 rounded-md border border-destructive bg-card px-3 py-2 text-sm whitespace-nowrap text-destructive shadow-sm"
        >
          {state.formError}
        </p>
      )}
    </form>
  );
}
