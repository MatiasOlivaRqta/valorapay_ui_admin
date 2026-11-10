"use client";

import { ConfirmActionButton } from "./ConfirmActionButton";

export type ReactivateFeeState = {
  result?: "reactivated" | "FEE_NOT_FOUND" | "FEE_ALREADY_ACTIVE" | "ACTIVE_FEE_ALREADY_EXISTS" | "CUSTOMER_NOT_ELIGIBLE" | "error";
};

type ReactivateFeeButtonProps = {
  feeId: string;
  action: (
    prevState: ReactivateFeeState,
    formData: FormData,
  ) => Promise<ReactivateFeeState>;
};

const RESULT_MESSAGES = {
  FEE_NOT_FOUND: { role: "alert", message: "This fee no longer exists." },
  FEE_ALREADY_ACTIVE: { role: "alert", message: "This fee is already active." },
  ACTIVE_FEE_ALREADY_EXISTS: { role: "alert", message: "Another active fee already exists for this customer, type and method." },
  CUSTOMER_NOT_ELIGIBLE: { role: "alert", message: "This customer cannot have active fees." },
  error: { role: "alert", message: "Something went wrong. Please try again." },
} as const;

export function ReactivateFeeButton({ feeId, action }: ReactivateFeeButtonProps) {
  return (
    <ConfirmActionButton<ReactivateFeeState>
      targetId={feeId}
      action={action}
      label="Reactivate"
      triggerIcon="reactivate"
      pendingLabel="Reactivating…"
      confirmation="Reactivate this fee? It will apply again."
      successResult="reactivated"
      messages={RESULT_MESSAGES}
    />
  );
}
