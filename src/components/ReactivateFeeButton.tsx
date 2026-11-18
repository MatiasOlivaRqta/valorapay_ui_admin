"use client";

import { ActionDialog } from "./ActionDialog";

export type ReactivateFeeState = {
  result?: "reactivated" | "FEE_NOT_FOUND" | "FEE_ALREADY_ACTIVE" | "ACTIVE_FEE_ALREADY_EXISTS" | "CUSTOMER_NOT_ELIGIBLE" | "error";
};

type ReactivateFeeButtonProps = {
  asMenuItem?: boolean;
  feeId: string;
  feeLabel: string;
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

export function ReactivateFeeButton({ feeId, feeLabel, action, asMenuItem = false }: ReactivateFeeButtonProps) {
  return (
    <ActionDialog<ReactivateFeeState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      action={action}
      triggerLabel={asMenuItem ? "Reactivate fee" : "Reactivate"}
      triggerIcon={<svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11a9 9 0 1 1 2.6 7.4" /><path d="M3 4v7h7" /></svg>}
      submitLabel="Reactivate fee now"
      pendingLabel="Reactivating…"
      tone="success"
      title={
        <span className="flex items-center gap-3">
          <svg aria-hidden="true" className="size-6 shrink-0 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 11a9 9 0 0 1 15.4-5.4L21 8M21 3v5h-5M21 13a9 9 0 0 1-15.4 5.4L3 16M3 21v-5h5" />
          </svg>
          <span>Reactivate fee: {feeLabel}</span>
        </span>
      }
      description="The fee will apply again to new operations."
      successResult="reactivated"
      messages={RESULT_MESSAGES}
    >
      {() => (
        <>
          <div className="space-y-3 rounded-2xl border border-border p-4 text-sm">
            <p className="flex items-start gap-3">
              <svg aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 4 4L19 6" />
              </svg>
              <span><strong>Re-enabled:</strong> The percentage and fixed amount are charged on new operations.</span>
            </p>
            <p className="flex items-start gap-3 text-muted-foreground">
              <svg aria-hidden="true" className="mt-0.5 size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 7h.01" />
              </svg>
              <span>Operations already processed keep the fee they were charged.</span>
            </p>
          </div>
          <input type="hidden" name="id" value={feeId} />
        </>
      )}
    </ActionDialog>
  );
}
