"use client";

import { useId, useState } from "react";
import { ActionDialog } from "./ActionDialog";
import { CodeBoxesInput } from "./CodeBoxesInput";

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
  const [cvuFate, setCvuFate] = useState<"receive_only" | "close" | undefined>();
  const codeId = useId();

  return (
    <ActionDialog<DeactivateCustomerState>
      triggerLabel="Deactivate"
      triggerIcon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m5.6 5.6 12.8 12.8" />
        </svg>
      }
      tone="destructive"
      onOpen={() => setCvuFate(undefined)}
      submitDisabled={!cvuFate}
      title="Deactivate customer"
      description={<>Deactivate {customerName}? They will lose access.</>}
      action={action}
      successResult="deactivated"
      messages={ERROR_MESSAGES}
      submitLabel="Deactivate"
      pendingLabel="Deactivating…"
    >
      {(_state, pending) => (
        <>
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
        </>
      )}
    </ActionDialog>
  );
}
