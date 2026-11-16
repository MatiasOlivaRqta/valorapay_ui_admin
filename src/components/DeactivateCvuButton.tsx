"use client";

import { useId } from "react";
import { ActionDialog } from "./ActionDialog";
import { CodeBoxesInput } from "./CodeBoxesInput";

export type DeactivateCvuState = {
  result?: "deactivated" | "INVALID_TWO_FACTOR_CODE" | "TOO_MANY_TWO_FACTOR_ATTEMPTS" | "VALIDATION_ERROR" | "CVU_ALREADY_INACTIVE" | "CUSTOMER_DEACTIVATED" | "CVU_NOT_FOUND" | "error";
};

type DeactivateCvuButtonProps = {
  customerId: string;
  cvuId: string;
  cvuNumber: string;
  action: (prevState: DeactivateCvuState, formData: FormData) => Promise<DeactivateCvuState>;
};

const ERROR_MESSAGES = {
  INVALID_TWO_FACTOR_CODE: "The authenticator code is invalid. Please try again.",
  TOO_MANY_TWO_FACTOR_ATTEMPTS: "Too many attempts. Please try again later.",
  VALIDATION_ERROR: "Enter a 6-digit authenticator code.",
  CVU_ALREADY_INACTIVE: "This CVU is already inactive.",
  CUSTOMER_DEACTIVATED: "This customer is deactivated.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  error: "Something went wrong. Please try again.",
};

export function DeactivateCvuButton({ customerId, cvuId, cvuNumber, action }: DeactivateCvuButtonProps) {
  const codeId = useId();

  return (
    <ActionDialog<DeactivateCvuState>
      triggerLabel="Deactivate CVU"
      triggerIcon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m5.6 5.6 12.8 12.8" />
        </svg>
      }
      tone="destructive"
      title="Deactivate CVU"
      description={<>Deactivate {cvuNumber}? Enter the 6-digit code from your authenticator app.</>}
      action={action}
      successResult="deactivated"
      messages={ERROR_MESSAGES}
      submitLabel="Deactivate"
      pendingLabel="Deactivating…"
    >
      {(_state, pending) => (
        <>
          <input type="hidden" name="customerId" value={customerId} />
          <input type="hidden" name="cvuId" value={cvuId} />
          <fieldset disabled={pending}>
            <CodeBoxesInput id={codeId} />
          </fieldset>
        </>
      )}
    </ActionDialog>
  );
}
