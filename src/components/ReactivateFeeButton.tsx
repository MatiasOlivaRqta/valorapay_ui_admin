"use client";

import { ActionDialog } from "./ActionDialog";

export type ReactivateFeeState = {
  result?: "reactivated" | "FEE_NOT_FOUND" | "FEE_ALREADY_ACTIVE" | "ACTIVE_FEE_ALREADY_EXISTS" | "CUSTOMER_NOT_ELIGIBLE" | "error";
};

type ReactivateFeeButtonProps = {
  asMenuItem?: boolean;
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

export function ReactivateFeeButton({ feeId, action, asMenuItem = false }: ReactivateFeeButtonProps) {
  return (
    <ActionDialog<ReactivateFeeState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      action={action}
      triggerLabel={asMenuItem ? "Reactivate fee" : "Reactivate"}
      triggerIcon={<svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11a9 9 0 1 1 2.6 7.4" /><path d="M3 4v7h7" /></svg>}
      submitLabel="Reactivate"
      appearance="confirmation"
      pendingLabel="Reactivating…"
      title="Reactivate this fee? It will apply again."
      successResult="reactivated"
      messages={RESULT_MESSAGES}
    >
      {() => <input type="hidden" name="id" value={feeId} />}
    </ActionDialog>
  );
}
