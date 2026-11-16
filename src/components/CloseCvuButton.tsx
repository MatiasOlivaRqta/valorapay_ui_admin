"use client";

import { useActionState, useId, useState } from "react";
import { CodeBoxesInput } from "./CodeBoxesInput";
import { IconButton } from "./IconButton";
import { PrimaryButton } from "./PrimaryButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

export type CloseCvuState = {
  result?: "closed" | "INVALID_TWO_FACTOR_CODE" | "TOO_MANY_TWO_FACTOR_ATTEMPTS" | "VALIDATION_ERROR" | "CVU_ALREADY_CLOSED" | "BANK_UNAVAILABLE" | "CVU_NOT_FOUND" | "error";
};

type CloseCvuButtonProps = {
  customerId: string;
  cvuId: string;
  cvuNumber: string;
  action: (prevState: CloseCvuState, formData: FormData) => Promise<CloseCvuState>;
};

const ERROR_MESSAGES = {
  INVALID_TWO_FACTOR_CODE: "The authenticator code is invalid. Please try again.",
  TOO_MANY_TWO_FACTOR_ATTEMPTS: "Too many attempts. Please try again later.",
  VALIDATION_ERROR: "Enter a 6-digit authenticator code.",
  CVU_ALREADY_CLOSED: "This CVU is already closed.",
  BANK_UNAVAILABLE: "The bank is unavailable. Please try again later.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  error: "Something went wrong. Please try again.",
};

export function CloseCvuButton({ customerId, cvuId, cvuNumber, action }: CloseCvuButtonProps) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const codeId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const [state, formAction, pending] = useActionState<CloseCvuState, FormData>(async (prevState, formData) => {
    const nextState = await action(prevState, formData);
    if (nextState.result === "closed") setOpen(false);
    return nextState;
  }, {});
  const errorMessage = state.result && state.result !== "closed" ? ERROR_MESSAGES[state.result] : undefined;

  return (
    <div className="shrink-0">
      <IconButton label="Close CVU" tone="destructive" disabled={pending} aria-busy={pending} onClick={() => setOpen(true)} icon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m5.6 5.6 12.8 12.8" />
        </svg>
      } />
      {open && (
        <>
          <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/50" />
          <dialog ref={dialogRef} open aria-modal="true" aria-labelledby={headingId} onCancel={(event) => {
            event.preventDefault();
            setOpen(false);
          }} className="fixed inset-0 z-50 m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg">
            <h2 id={headingId} className="font-display text-2xl font-semibold">Close CVU</h2>
            <p className="mt-2 text-sm text-muted-foreground">Permanently close {cvuNumber}? Closing is permanent and cannot be undone. Enter the 6-digit code from your authenticator app.</p>
            <form action={formAction} className="mt-6 space-y-6">
              <input type="hidden" name="customerId" value={customerId} />
              <input type="hidden" name="cvuId" value={cvuId} />
              <fieldset disabled={pending}>
                <CodeBoxesInput id={codeId} />
              </fieldset>
              {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
              <div className="flex justify-end gap-3">
                <button type="button" disabled={pending} onClick={() => setOpen(false)} className="min-h-11 cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary">Cancel</button>
                <PrimaryButton type="submit" pending={pending} pendingLabel="Closing..." className="w-auto! px-6">Close permanently</PrimaryButton>
              </div>
            </form>
          </dialog>
        </>
      )}
    </div>
  );
}
