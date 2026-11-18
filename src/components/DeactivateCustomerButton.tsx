"use client";

import { useId, useState } from "react";
import { ActionDialog } from "./ActionDialog";
import { CodeBoxesInput } from "./CodeBoxesInput";

export type DeactivateCustomerState = {
  result?: "deactivated" | "CUSTOMER_ALREADY_DEACTIVATED" | "CUSTOMER_NOT_FOUND" | "INVALID_TWO_FACTOR_CODE" | "TOO_MANY_TWO_FACTOR_ATTEMPTS" | "VALIDATION_ERROR" | "BANK_UNAVAILABLE" | "CUSTOMER_DEACTIVATION_IN_PROGRESS" | "error";
};

type DeactivateCustomerButtonProps = {
  asMenuItem?: boolean;
  customerId: string;
  customerName: string;
  action: (
    prevState: DeactivateCustomerState,
    formData: FormData,
  ) => Promise<DeactivateCustomerState>;
};

const ERROR_MESSAGES = {
  CUSTOMER_ALREADY_DEACTIVATED: "This customer is already deactivated.",
  CUSTOMER_DEACTIVATION_IN_PROGRESS: "Another admin is already deactivating this customer. Please try again in a moment.",
  CUSTOMER_NOT_FOUND: "This customer no longer exists.",
  INVALID_TWO_FACTOR_CODE: "The authenticator code is invalid. Please try again.",
  TOO_MANY_TWO_FACTOR_ATTEMPTS: "Too many attempts. Please try again later.",
  VALIDATION_ERROR: "Choose what happens to the CVUs and enter a 6-digit authenticator code when closing permanently.",
  BANK_UNAVAILABLE: "The bank is unavailable. Please try again later.",
  error: "Something went wrong. Please try again.",
};

export function DeactivateCustomerButton({ customerId, customerName, action, asMenuItem = false }: DeactivateCustomerButtonProps) {
  const [cvuFate, setCvuFate] = useState<"receive_only" | "close">("receive_only");
  const codeId = useId();

  return (
    <ActionDialog<DeactivateCustomerState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      triggerLabel="Deactivate customer…"
      triggerIcon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m5.6 5.6 12.8 12.8" />
        </svg>
      }
      tone="destructive"
      onOpen={() => setCvuFate("receive_only")}
      title={`Deactivate customer: ${customerName}`}
      description="The customer will temporarily lose access to the portal."
      action={action}
      successResult="deactivated"
      messages={ERROR_MESSAGES}
      submitLabel={cvuFate === "close" ? "Close accounts permanently" : "Deactivate temporarily (Receive only)"}
      pendingLabel="Deactivating…"
    >
      {(_state, pending) => (
        <>
          <fieldset disabled={pending} className="space-y-3">
            <legend className="mb-3 text-sm font-medium">What will happen to their CVUs and linked accounts?</legend>
            <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm ${cvuFate === "receive_only" ? "border-primary bg-primary/10" : "border-border"}`}>
              <input type="radio" name="cvu_fate" value="receive_only" required checked={cvuFate === "receive_only"} onChange={() => setCvuFate("receive_only")} className="size-4 accent-primary" />
              <span className="min-w-0 space-y-2">
                <span className="block font-semibold">Receive-Only Mode (Preventive Pause)</span>
                <span className="inline-block rounded-full bg-primary/15 px-2 py-1 text-xs text-primary">Reversible</span>
                <span className="block leading-relaxed text-muted-foreground">Blocks outgoing transfers and withdrawals, but still allows receiving funds and deposits as usual. Accounts are kept intact.</span>
              </span>
            </label>
            <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm ${cvuFate === "close" ? "border-destructive bg-destructive/10" : "border-border"}`}>
              <input type="radio" name="cvu_fate" value="close" required checked={cvuFate === "close"} onChange={() => setCvuFate("close")} className="size-4 accent-destructive" />
              <span className="min-w-0 space-y-2">
                <span className="block font-semibold">Permanent Closure with the Bank</span>
                <span className="inline-block rounded-full bg-destructive/15 px-2 py-1 text-xs text-destructive">Irreversible</span>
                <span className="block leading-relaxed text-muted-foreground">Full closure of the accounts and removal of the CVU. It cannot be recovered and requires a zero balance.</span>
              </span>
            </label>
            {cvuFate === "close" && <CodeBoxesInput id={codeId} />}
          </fieldset>
          <input type="hidden" name="id" value={customerId} />
        </>
      )}
    </ActionDialog>
  );
}
