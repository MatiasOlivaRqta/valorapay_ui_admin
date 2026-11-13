"use client";

import { useActionState, useId, useState } from "react";
import { PrimaryButton } from "./PrimaryButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

export type NewCvuState = {
  result?: "created" | "ALIAS_ALREADY_TAKEN" | "VALIDATION_ERROR" | "CUSTOMER_NOT_ACTIVE" | "CUSTOMER_WITHOUT_TAX_ID" | "CUSTOMER_NOT_FOUND" | "BANK_UNAVAILABLE" | "error";
};

type NewCvuButtonProps = {
  customerId: string;
  customerName: string;
  active: boolean;
  action: (prevState: NewCvuState, formData: FormData) => Promise<NewCvuState>;
};

const ERROR_MESSAGES = {
  ALIAS_ALREADY_TAKEN: "This alias is already taken. Try another one or leave it empty.",
  VALIDATION_ERROR: "Use 6 to 20 lowercase letters, numbers, dots or hyphens.",
  CUSTOMER_NOT_ACTIVE: "This customer is not active.",
  CUSTOMER_WITHOUT_TAX_ID: "This customer has no CUIT yet, so a CVU can't be opened.",
  CUSTOMER_NOT_FOUND: "This customer no longer exists.",
  BANK_UNAVAILABLE: "The bank is not available. Please try again later.",
  error: "Something went wrong. Please try again.",
};

const BUTTON_CLASS_NAME = "min-h-11 shrink-0 cursor-pointer rounded-full border border-border bg-transparent px-5 py-2.5 text-sm font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";

export function NewCvuButton({ customerId, customerName, active, action }: NewCvuButtonProps) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const descriptionId = useId();
  const aliasId = useId();
  const hintId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const [state, formAction, pending] = useActionState<NewCvuState, FormData>(async (prevState, formData) => {
    const nextState = await action(prevState, formData);
    if (nextState.result === "created") setOpen(false);
    return nextState;
  }, {});
  const errorMessage = state.result && state.result !== "created" ? ERROR_MESSAGES[state.result] : undefined;

  if (!active) return null;

  return (
    <div className="shrink-0">
      <PrimaryButton type="button" pending={pending} pendingLabel="Creating…" className="inline-flex items-center justify-center gap-2 px-5" onClick={() => setOpen(true)}>
        <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        New CVU
      </PrimaryButton>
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
                <h2 id={headingId} className="font-display text-2xl font-bold">New CVU</h2>
                <p id={descriptionId} className="text-sm leading-relaxed text-muted-foreground">Opens a new account in Bank A for {customerName}.</p>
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
                  <span className="text-xs text-muted-foreground">Optional</span>
                </div>
                <input
                  id={aliasId}
                  name="alias"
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
                  6–20 lowercase letters, numbers, dots or hyphens. Leave it empty and we&apos;ll generate one, like <span className="text-foreground">rio.mesa.nube</span>.
                </p>
              </div>
              <input type="hidden" name="customerId" value={customerId} />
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
                <PrimaryButton type="submit" pending={pending} pendingLabel="Creating…" className="w-auto! px-6">
                  Create CVU
                </PrimaryButton>
              </div>
            </form>
          </dialog>
        </>
      )}
    </div>
  );
}
