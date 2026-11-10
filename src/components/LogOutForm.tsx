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
        title="Log out"
        className="relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-destructive/15 hover:text-destructive focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
      >
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
        <span className="sr-only">{pending ? "Logging out…" : "Log out"}</span>
      </button>
      {state.formError && (
        <p
          role="alert"
          className="absolute right-0 bottom-full z-10 mb-2 rounded-md border border-destructive bg-card px-3 py-2 text-sm whitespace-nowrap text-destructive shadow-sm"
        >
          {state.formError}
        </p>
      )}
    </form>
  );
}
