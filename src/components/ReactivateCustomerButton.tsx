"use client";

import { ActionDialog } from "./ActionDialog";

export type ReactivateCustomerState = {
  result?: "reactivated" | "CUSTOMER_NOT_DEACTIVATED" | "CUSTOMER_NOT_FOUND" | "error";
};

type ReactivateCustomerButtonProps = {
  asMenuItem?: boolean;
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

export function ReactivateCustomerButton({ customerId, customerName, action, asMenuItem = false }: ReactivateCustomerButtonProps) {
  return (
    <ActionDialog<ReactivateCustomerState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      action={action}
      triggerLabel={asMenuItem ? "Reactivate customer account" : "Reactivate"}
      triggerIcon={<svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11a9 9 0 1 1 2.6 7.4" /><path d="M3 4v7h7" /></svg>}
      pendingLabel="Reactivating…"
      tone="success"
      title={
        <span className="flex items-center gap-3">
          <svg aria-hidden="true" className="size-6 shrink-0 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 11a9 9 0 0 1 15.4-5.4L21 8M21 3v5h-5M21 13a9 9 0 0 1-15.4 5.4L3 16M3 21v-5h5" />
          </svg>
          <span>Reactivate customer: {customerName}</span>
        </span>
      }
      description="The customer will recover full access to the portal and services."
      submitLabel="Reactivate customer now"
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
              <span><strong>Re-enabled:</strong> Outgoing transfers, withdrawals and login access.</span>
            </p>
            <p className="flex items-start gap-3 text-muted-foreground">
              <svg aria-hidden="true" className="mt-0.5 size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 7h.01" />
              </svg>
              <span>Their CVUs will be operational again immediately.</span>
            </p>
          </div>
          <input type="hidden" name="id" value={customerId} />
        </>
      )}
    </ActionDialog>
  );
}
