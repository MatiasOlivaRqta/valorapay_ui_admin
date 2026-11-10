"use client";

import { ConfirmActionButton } from "./ConfirmActionButton";

export type ReactivateCustomerState = {
  result?: "reactivated" | "CUSTOMER_NOT_DEACTIVATED" | "CUSTOMER_NOT_FOUND" | "error";
};

type ReactivateCustomerButtonProps = {
  customerId: string;
  customerName: string;
  action: (
    prevState: ReactivateCustomerState,
    formData: FormData,
  ) => Promise<ReactivateCustomerState>;
};

const RESULT_MESSAGES = {
  CUSTOMER_NOT_DEACTIVATED: { role: "alert", message: "This customer is not deactivated." },
  CUSTOMER_NOT_FOUND: { role: "alert", message: "This customer no longer exists." },
  error: { role: "alert", message: "Something went wrong. Please try again." },
} as const;

export function ReactivateCustomerButton({ customerId, customerName, action }: ReactivateCustomerButtonProps) {
  return (
    <ConfirmActionButton<ReactivateCustomerState>
      targetId={customerId}
      action={action}
      label="Reactivate"
      triggerIcon="reactivate"
      pendingLabel="Reactivating…"
      confirmation={`Reactivate ${customerName}? They will recover access.`}
      successResult="reactivated"
      messages={RESULT_MESSAGES}
    />
  );
}
