"use client";

import { useId } from "react";
import { ActionDialog } from "./ActionDialog";
import { CodeBoxesInput } from "./CodeBoxesInput";

export type DeactivateFeeState = {
  result?: "deactivated" | "INVALID_TWO_FACTOR_CODE" | "TOO_MANY_TWO_FACTOR_ATTEMPTS" | "FEE_ALREADY_INACTIVE" | "FEE_NOT_FOUND" | "VALIDATION_ERROR" | "error";
};

type DeactivateFeeButtonProps = {
  asMenuItem?: boolean;
  feeId: string;
  action: (
    prevState: DeactivateFeeState,
    formData: FormData,
  ) => Promise<DeactivateFeeState>;
};

const RESULT_MESSAGES = {
  INVALID_TWO_FACTOR_CODE: "The code is not valid. Try again.",
  TOO_MANY_TWO_FACTOR_ATTEMPTS: "Too many wrong codes. Try again in a few minutes.",
  FEE_ALREADY_INACTIVE: "This fee is already inactive.",
  FEE_NOT_FOUND: "This fee no longer exists.",
  VALIDATION_ERROR: "Enter the 6-digit authenticator code.",
  error: "Something went wrong. Please try again.",
};

export function DeactivateFeeButton({ feeId, action, asMenuItem = false }: DeactivateFeeButtonProps) {
  const codeId = useId();

  return (
    <ActionDialog<DeactivateFeeState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      triggerLabel="Deactivate fee"
      triggerIcon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m5.6 5.6 12.8 12.8" />
        </svg>
      }
      tone="destructive"
      title="Deactivate fee"
      description="Enter the 6-digit code from your authenticator app. The fee stops applying to new operations."
      action={action}
      successResult="deactivated"
      messages={RESULT_MESSAGES}
      submitLabel="Deactivate fee"
      pendingLabel="Deactivating…"
    >
      {(_state, pending) => (
        <>
          <fieldset disabled={pending}>
            <CodeBoxesInput id={codeId} />
          </fieldset>
          <input type="hidden" name="id" value={feeId} />
        </>
      )}
    </ActionDialog>
  );
}
