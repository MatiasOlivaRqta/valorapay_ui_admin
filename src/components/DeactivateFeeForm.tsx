"use client";

import { useActionState, useId, useState } from "react";
import { CodeBoxesInput } from "./CodeBoxesInput";
import { PrimaryButton } from "./PrimaryButton";
import { IconButton } from "./IconButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

export type DeactivateFeeFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

type DeactivateFeeFormProps = {
  action: (prevState: DeactivateFeeFormState, formData: FormData) => Promise<DeactivateFeeFormState>;
};

const INITIAL_STATE: DeactivateFeeFormState = {};

export function DeactivateFeeForm({ action }: DeactivateFeeFormProps) {
  const [dismissedState, setDismissedState] = useState<DeactivateFeeFormState>();
  const [dialogSession, setDialogSession] = useState(0);
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const dialogState = state === dismissedState ? INITIAL_STATE : state;
  const openDialog = () => {
    setDismissedState(state);
    setDialogSession((session) => session + 1);
    setOpen(true);
  };

  return (
    <form action={formAction} onSubmit={() => setOpen(true)} className="absolute right-4 top-4 min-w-0 sm:right-8 sm:top-8">
      <IconButton label="Deactivate fee" tone="destructive" disabled={pending} onClick={openDialog} icon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m5.6 5.6 12.8 12.8" />
        </svg>
      } />
      {open && <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/50" />}
      <dialog
        ref={dialogRef}
        open={open}
        aria-modal="true"
        aria-labelledby={headingId}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        className="fixed inset-x-0 bottom-0 top-auto z-50 m-0 max-h-[90dvh] w-full max-w-none space-y-6 overflow-y-auto rounded-t-3xl border border-border bg-card p-6 text-foreground shadow-lg sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:h-fit sm:w-[calc(100%-2rem)] sm:max-w-lg sm:rounded-3xl"
      >
        <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-border sm:hidden" />
        <div className="flex items-center justify-between gap-4">
          <h2 id={headingId} className="font-display text-2xl font-semibold">Deactivate fee</h2>
          <IconButton label="Cancel" onClick={() => setOpen(false)} icon={
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          } />
        </div>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code from your authenticator app. The fee stops applying to new operations.
        </p>
        <CodeBoxesInput
          error={dialogState.fieldErrors?.code?.join(" ")}
          key={`${dialogSession}-${dialogState.values?.code ?? ""}`}
          id="deactivate-code"
          defaultValue={dialogState.values?.code ?? ""}
        />

        {dialogState.formError && (
          <p
            role="alert"
            className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {dialogState.formError}
          </p>
        )}

        <PrimaryButton type="submit" pending={pending} pendingLabel="Deactivate fee">
          Deactivate fee
        </PrimaryButton>
      </dialog>
    </form>
  );
}
