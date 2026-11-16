"use client";

import { useActionState, useId, useState } from "react";
import { CodeBoxesInput } from "./CodeBoxesInput";
import { IconButton } from "./IconButton";
import { PrimaryButton } from "./PrimaryButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

export type DeactivateCustomerState = {
  result?: "deactivated" | "CUSTOMER_ALREADY_DEACTIVATED" | "CUSTOMER_NOT_FOUND" | "INVALID_TWO_FACTOR_CODE" | "TOO_MANY_TWO_FACTOR_ATTEMPTS" | "VALIDATION_ERROR" | "BANK_UNAVAILABLE" | "CUSTOMER_DEACTIVATION_IN_PROGRESS" | "error";
};

type DeactivateCustomerButtonProps = {
  customerId: string;
  customerName: string;
  action: (
    prevState: DeactivateCustomerState,
    formData: FormData,
  ) => Promise<DeactivateCustomerState>;
};

const ERROR_MESSAGES = {
  CUSTOMER_ALREADY_DEACTIVATED: "This customer is already deactivated.",
  CUSTOMER_DEACTIVATION_IN_PROGRESS: "Another admin is already deactivating this customer. Please try again in a moment.",
  CUSTOMER_NOT_FOUND: "This customer no longer exists.",
  INVALID_TWO_FACTOR_CODE: "The authenticator code is invalid. Please try again.",
  TOO_MANY_TWO_FACTOR_ATTEMPTS: "Too many attempts. Please try again later.",
  VALIDATION_ERROR: "Choose what happens to the CVUs and enter a 6-digit authenticator code when closing permanently.",
  BANK_UNAVAILABLE: "The bank is unavailable. Please try again later.",
  error: "Something went wrong. Please try again.",
};

export function DeactivateCustomerButton({ customerId, customerName, action }: DeactivateCustomerButtonProps) {
  const [open, setOpen] = useState(false);
  const [cvuFate, setCvuFate] = useState<"receive_only" | "close" | undefined>();
  const headingId = useId();
  const codeId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const [state, formAction, pending] = useActionState<DeactivateCustomerState, FormData>(async (prevState, formData) => {
    const nextState = await action(prevState, formData);
    if (nextState.result === "deactivated") setOpen(false);
    return nextState;
  }, {});
  const errorMessage = state.result && state.result !== "deactivated" ? ERROR_MESSAGES[state.result] : undefined;

  return (
    <div className="shrink-0">
      <IconButton label="Deactivate" tone="destructive" disabled={pending} aria-busy={pending} onClick={() => {
        setCvuFate(undefined);
        setOpen(true);
      }} icon={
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
            <h2 id={headingId} className="font-display text-2xl font-semibold">Deactivate customer</h2>
            <p className="mt-2 text-sm text-muted-foreground">Deactivate {customerName}? They will lose access.</p>
            <form action={formAction} className="mt-6 space-y-6">
              <fieldset disabled={pending} className="space-y-3">
                <legend className="mb-3 text-sm font-medium">What happens to their CVUs?</legend>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <input type="radio" name="cvu_fate" value="receive_only" required checked={cvuFate === "receive_only"} onChange={() => setCvuFate("receive_only")} className="size-4 accent-primary" />
                  Receive only
                </label>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <input type="radio" name="cvu_fate" value="close" required checked={cvuFate === "close"} onChange={() => setCvuFate("close")} className="size-4 accent-primary" />
                  Close permanently
                </label>
                {cvuFate === "close" && <CodeBoxesInput id={codeId} />}
              </fieldset>
              <input type="hidden" name="id" value={customerId} />
              {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
              <div className="flex justify-end gap-3">
                <button type="button" disabled={pending} onClick={() => setOpen(false)} className="min-h-11 cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary">Cancel</button>
                <PrimaryButton type="submit" pending={pending} disabled={!cvuFate} pendingLabel="Deactivating…" className="w-auto! px-6">Deactivate</PrimaryButton>
              </div>
            </form>
          </dialog>
        </>
      )}
    </div>
  );
}
