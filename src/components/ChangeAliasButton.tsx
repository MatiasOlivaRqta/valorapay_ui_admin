"use client";

import { useActionState, useId, useState } from "react";
import { IconButton } from "./IconButton";
import { PrimaryButton } from "./PrimaryButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

export type ChangeAliasState = {
  result?: "changed" | "ALIAS_ALREADY_TAKEN" | "VALIDATION_ERROR" | "CVU_NOT_FOUND" | "BANK_UNAVAILABLE" | "error";
};

type ChangeAliasButtonProps = {
  customerId: string;
  cvuId: string;
  currentAlias: string | null;
  action: (prevState: ChangeAliasState, formData: FormData) => Promise<ChangeAliasState>;
};

const ERROR_MESSAGES = {
  ALIAS_ALREADY_TAKEN: "This alias is already taken. Try another one.",
  VALIDATION_ERROR: "Use 6 to 20 lowercase letters, numbers, dots or hyphens.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  BANK_UNAVAILABLE: "The bank is not available. Please try again later.",
  error: "Something went wrong. Please try again.",
};

const BUTTON_CLASS_NAME = "min-h-11 shrink-0 cursor-pointer rounded-full border border-border bg-transparent px-5 py-2.5 text-sm font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";

export function ChangeAliasButton({ customerId, cvuId, currentAlias, action }: ChangeAliasButtonProps) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const descriptionId = useId();
  const aliasId = useId();
  const hintId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const [state, formAction, pending] = useActionState<ChangeAliasState, FormData>(async (prevState, formData) => {
    const nextState = await action(prevState, formData);
    if (nextState.result === "changed") setOpen(false);
    return nextState;
  }, {});
  const errorMessage = state.result && state.result !== "changed" ? ERROR_MESSAGES[state.result] : undefined;

  return (
    <div className="shrink-0">
      <IconButton label="Change alias" onClick={() => setOpen(true)} icon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      } />
      {open && (
        <>
          <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/50" />
          <dialog
            ref={dialogRef}
            open
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            aria-describedby={descriptionId}
            onCancel={(event) => {
              event.preventDefault();
              setOpen(false);
            }}
            className="fixed inset-0 z-50 m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[480px] overflow-y-auto rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1.5">
                <h2 id={headingId} className="font-display text-2xl font-bold">Change alias</h2>
                <p id={descriptionId} className="text-sm leading-relaxed text-muted-foreground">Change the alias for this CVU.</p>
              </div>
              <button type="button" aria-label="Close" className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" onClick={() => setOpen(false)}>
                <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form action={formAction} className="mt-6 space-y-6">
              <div className="min-w-0 space-y-2">
                <div className="flex items-baseline justify-between gap-3">
                  <label htmlFor={aliasId} className="text-sm font-semibold">Alias</label>
                </div>
                <input
                  id={aliasId}
                  name="alias"
                  defaultValue={currentAlias ?? ""}
                  type="text"
                  placeholder="e.g. acme.pagos"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={pending}
                  aria-describedby={hintId}
                  aria-invalid={Boolean(errorMessage)}
                  className="min-h-12 w-full min-w-0 rounded-2xl border border-border bg-muted px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-invalid:border-destructive"
                />
                <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
                  6 to 20 lowercase letters, numbers, dots or hyphens.
                </p>
              </div>
              <input type="hidden" name="customerId" value={customerId} />
              <input type="hidden" name="cvuId" value={cvuId} />
              {errorMessage && (
                <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  <svg aria-hidden="true" className="mt-0.5 size-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <span>{errorMessage}</span>
                </div>
              )}
              <div className="flex flex-wrap justify-end gap-3">
                <button type="button" disabled={pending} className={BUTTON_CLASS_NAME} onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <PrimaryButton type="submit" pending={pending} pendingLabel="Saving…" className="w-auto! px-6">
                  Save
                </PrimaryButton>
              </div>
            </form>
          </dialog>
        </>
      )}
    </div>
  );
}
