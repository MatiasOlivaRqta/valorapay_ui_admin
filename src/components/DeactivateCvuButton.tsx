"use client";

import { useId } from "react";
import { ActionDialog } from "./ActionDialog";
import { CodeBoxesInput } from "./CodeBoxesInput";

export type DeactivateCvuState = {
  result?: "deactivated" | "INVALID_TWO_FACTOR_CODE" | "TOO_MANY_TWO_FACTOR_ATTEMPTS" | "VALIDATION_ERROR" | "CVU_ALREADY_INACTIVE" | "CUSTOMER_DEACTIVATED" | "CVU_NOT_FOUND" | "error";
};

type DeactivateCvuButtonProps = {
  asMenuItem?: boolean;
  customerId: string;
  cvuId: string;
  cvuNumber: string;
  action: (prevState: DeactivateCvuState, formData: FormData) => Promise<DeactivateCvuState>;
};

const ERROR_MESSAGES = {
  INVALID_TWO_FACTOR_CODE: "The authenticator code is invalid. Please try again.",
  TOO_MANY_TWO_FACTOR_ATTEMPTS: "Too many attempts. Please try again later.",
  VALIDATION_ERROR: "Enter a 6-digit authenticator code.",
  CVU_ALREADY_INACTIVE: "This CVU is already inactive.",
  CUSTOMER_DEACTIVATED: "This customer is deactivated.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  error: "Something went wrong. Please try again.",
};

export function DeactivateCvuButton({ customerId, cvuId, cvuNumber, action, asMenuItem = false }: DeactivateCvuButtonProps) {
  const codeId = useId();

  return (
    <ActionDialog<DeactivateCvuState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      triggerLabel={asMenuItem ? "Deactivate" : "Deactivate CVU"}
      triggerIcon={
        <svg aria-hidden="true" className={asMenuItem ? "size-[18px] shrink-0" : "size-5"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </svg>
      }
      tone="warning"
      title={
        <span className="flex items-start gap-3">
          <span className="flex size-[52px] shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block">Deactivate CVU</span>
            <span aria-hidden="true" className="mt-1 block break-all font-mono text-xs font-normal text-muted-foreground">{cvuNumber}</span>
          </span>
        </span>
      }
      description={
        <>
          <span className="sr-only">CVU {cvuNumber}. </span>
          <span className="mt-6 block rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground">You can reactivate this CVU at any time from its actions menu.</span>
          <span className="mt-4 block">Enter the 6-digit code from your authenticator app.</span>
        </>
      }
      action={action}
      successResult="deactivated"
      messages={ERROR_MESSAGES}
      submitLabel="Deactivate"
      pendingLabel="Deactivating…"
    >
      {(_state, pending) => (
        <>
          <input type="hidden" name="customerId" value={customerId} />
          <input type="hidden" name="cvuId" value={cvuId} />
          <fieldset disabled={pending}>
            <CodeBoxesInput id={codeId} />
          </fieldset>
        </>
      )}
    </ActionDialog>
  );
}
