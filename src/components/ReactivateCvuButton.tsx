"use client";

import { ActionDialog } from "./ActionDialog";

export type ReactivateCvuState = {
  result?: "reactivated" | "CVU_ALREADY_ACTIVE" | "CUSTOMER_DEACTIVATED" | "CVU_NOT_FOUND" | "error";
};

type ReactivateCvuButtonProps = {
  customerId: string;
  cvuId: string;
  cvuNumber: string;
  action: (prevState: ReactivateCvuState, formData: FormData) => Promise<ReactivateCvuState>;
};

const ERROR_MESSAGES = {
  CVU_ALREADY_ACTIVE: "This CVU is already active.",
  CUSTOMER_DEACTIVATED: "This customer is deactivated.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  error: "Something went wrong. Please try again.",
};

export function ReactivateCvuButton({ customerId, cvuId, cvuNumber, action }: ReactivateCvuButtonProps) {

  return (
    <ActionDialog<ReactivateCvuState>
      triggerLabel="Reactivate CVU"
      triggerIcon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11a9 9 0 1 1 2.6 7.4" />
          <path d="M3 4v7h7" />
        </svg>
      }
      title="Reactivate CVU"
      description={<>Reactivate {cvuNumber}?</>}
      action={action}
      successResult="reactivated"
      messages={ERROR_MESSAGES}
      submitLabel="Reactivate"
      pendingLabel="Reactivating…"
    >
      {() => (
        <>
          <input type="hidden" name="customerId" value={customerId} />
          <input type="hidden" name="cvuId" value={cvuId} />
        </>
      )}
    </ActionDialog>
  );
}
