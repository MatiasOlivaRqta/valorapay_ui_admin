"use client";

import { ConfirmActionButton } from "./ConfirmActionButton";

export type DeactivateCustomerState = {
  result?: "deactivated" | "CUSTOMER_ALREADY_DEACTIVATED" | "CUSTOMER_NOT_FOUND" | "error";
};

type DeactivateCustomerButtonProps = {
  customerId: string;
  customerName: string;
  action: (
    prevState: DeactivateCustomerState,
    formData: FormData,
  ) => Promise<DeactivateCustomerState>;
};

const RESULT_MESSAGES = {
  CUSTOMER_ALREADY_DEACTIVATED: { role: "alert", message: "This customer is already deactivated." },
  CUSTOMER_NOT_FOUND: { role: "alert", message: "This customer no longer exists." },
  error: { role: "alert", message: "Something went wrong. Please try again." },
} as const;

export function DeactivateCustomerButton({ customerId, customerName, action }: DeactivateCustomerButtonProps) {
  return (
    <ConfirmActionButton<DeactivateCustomerState>
      targetId={customerId}
      action={action}
      label="Deactivate"
      triggerIcon="deactivate"
      pendingLabel="Deactivating…"
      confirmation={`Deactivate ${customerName}? They will lose access.`}
      successResult="deactivated"
      messages={RESULT_MESSAGES}
    />
  );
}
