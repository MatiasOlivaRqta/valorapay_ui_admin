"use client";

import { useActionState, useId, useState } from "react";
import { IconButton } from "./IconButton";
import { PrimaryButton } from "./PrimaryButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

export type ReactivateCvuState = {
  result?: "reactivated" | "CVU_ALREADY_ACTIVE" | "CUSTOMER_DEACTIVATED" | "CVU_NOT_FOUND" | "error";
};

type ReactivateCvuButtonProps = {
  customerId: string;
  cvuId: string;
  cvuNumber: string;
  action: (prevState: ReactivateCvuState, formData: FormData) => Promise<ReactivateCvuState>;
};

const ERROR_MESSAGES = {
  CVU_ALREADY_ACTIVE: "This CVU is already active.",
  CUSTOMER_DEACTIVATED: "This customer is deactivated.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  error: "Something went wrong. Please try again.",
};

export function ReactivateCvuButton({ customerId, cvuId, cvuNumber, action }: ReactivateCvuButtonProps) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const [state, formAction, pending] = useActionState<ReactivateCvuState, FormData>(async (prevState, formData) => {
    const nextState = await action(prevState, formData);
    if (nextState.result === "reactivated") setOpen(false);
    return nextState;
  }, {});
  const errorMessage = state.result && state.result !== "reactivated" ? ERROR_MESSAGES[state.result] : undefined;

  return (
    <div className="shrink-0">
      <IconButton label="Reactivate CVU" disabled={pending} aria-busy={pending} onClick={() => setOpen(true)} icon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11a9 9 0 1 1 2.6 7.4" />
          <path d="M3 4v7h7" />
        </svg>
      } />
      {open && (
        <>
          <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/50" />
          <dialog ref={dialogRef} open aria-modal="true" aria-labelledby={headingId} onCancel={(event) => {
            event.preventDefault();
            setOpen(false);
          }} className="fixed inset-0 z-50 m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg">
            <h2 id={headingId} className="font-display text-2xl font-semibold">Reactivate CVU</h2>
            <p className="mt-2 text-sm text-muted-foreground">Reactivate {cvuNumber}?</p>
            <form action={formAction} className="mt-6 space-y-6">
              <input type="hidden" name="customerId" value={customerId} />
              <input type="hidden" name="cvuId" value={cvuId} />
              {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
              <div className="flex justify-end gap-3">
                <button type="button" disabled={pending} onClick={() => setOpen(false)} className="min-h-11 cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary">Cancel</button>
                <PrimaryButton type="submit" pending={pending} pendingLabel="Reactivating…" className="w-auto! px-6">Reactivate</PrimaryButton>
              </div>
            </form>
          </dialog>
        </>
      )}
    </div>
  );
}
