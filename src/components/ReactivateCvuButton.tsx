"use client";

import { ActionDialog } from "./ActionDialog";

export type ReactivateCvuState = {
  result?: "reactivated" | "CVU_ALREADY_ACTIVE" | "CUSTOMER_DEACTIVATED" | "CVU_NOT_FOUND" | "error";
};

type ReactivateCvuButtonProps = {
  asMenuItem?: boolean;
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

export function ReactivateCvuButton({ customerId, cvuId, cvuNumber, action, asMenuItem = false }: ReactivateCvuButtonProps) {

  return (
    <ActionDialog<ReactivateCvuState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      triggerLabel={asMenuItem ? "Reactivate" : "Reactivate CVU"}
      triggerIcon={
        <svg aria-hidden="true" className={asMenuItem ? "size-[18px] shrink-0" : "size-5"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 1 1-3-6.7" />
          <path d="M21 4v5h-5" />
        </svg>
      }
      tone="success"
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
