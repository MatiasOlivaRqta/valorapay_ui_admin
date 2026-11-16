"use client";

import { useId } from "react";
import { ActionDialog } from "./ActionDialog";
import { CodeBoxesInput } from "./CodeBoxesInput";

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
  const codeId = useId();

  return (
    <ActionDialog<CloseCvuState>
      triggerLabel="Close CVU"
      triggerIcon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m5.6 5.6 12.8 12.8" />
        </svg>
      }
      tone="destructive"
      title="Close CVU"
      description={<>Permanently close {cvuNumber}? Closing is permanent and cannot be undone. Enter the 6-digit code from your authenticator app.</>}
      action={action}
      successResult="closed"
      messages={ERROR_MESSAGES}
      submitLabel="Close permanently"
      pendingLabel="Closing..."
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
