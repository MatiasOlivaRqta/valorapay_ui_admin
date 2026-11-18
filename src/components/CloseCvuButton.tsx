"use client";

import { useId } from "react";
import { ActionDialog } from "./ActionDialog";
import { CodeBoxesInput } from "./CodeBoxesInput";

export type CloseCvuState = {
  result?: "closed" | "INVALID_TWO_FACTOR_CODE" | "TOO_MANY_TWO_FACTOR_ATTEMPTS" | "VALIDATION_ERROR" | "CVU_ALREADY_CLOSED" | "BANK_UNAVAILABLE" | "CVU_NOT_FOUND" | "error";
};

type CloseCvuButtonProps = {
  asMenuItem?: boolean;
  customerId: string;
  cvuId: string;
  cvuNumber: string;
  action: (prevState: CloseCvuState, formData: FormData) => Promise<CloseCvuState>;
};

const ERROR_MESSAGES = {
  INVALID_TWO_FACTOR_CODE: "The authenticator code is invalid. Please try again.",
  TOO_MANY_TWO_FACTOR_ATTEMPTS: "Too many attempts. Please try again later.",
  VALIDATION_ERROR: "Enter a 6-digit authenticator code.",
  CVU_ALREADY_CLOSED: "This CVU is already closed.",
  BANK_UNAVAILABLE: "The bank is unavailable. Please try again later.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  error: "Something went wrong. Please try again.",
};

export function CloseCvuButton({ customerId, cvuId, cvuNumber, action, asMenuItem = false }: CloseCvuButtonProps) {
  const codeId = useId();

  return (
    <ActionDialog<CloseCvuState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      triggerLabel="Close CVU"
      triggerIcon={
        <svg aria-hidden="true" className={asMenuItem ? "size-[18px] shrink-0" : "size-5"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6" />
        </svg>
      }
      tone="destructive"
      title={
        <span className="flex items-start gap-3">
          <span className="flex size-[52px] shrink-0 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive">
            <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11ZM12 8v4M12 16h.01" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block">Close CVU</span>
            <span aria-hidden="true" className="mt-1 block break-all font-mono text-xs font-normal text-muted-foreground">{cvuNumber}</span>
          </span>
        </span>
      }
      description={
        <>
          <span className="mt-6 block rounded-2xl border border-destructive/35 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive">
            <strong className="block font-medium">Closing is permanent and cannot be undone.</strong>
            <span className="mt-1 block">The CVU {cvuNumber} will be closed with the bank.</span>
          </span>
          <span className="mt-4 block">Enter the 6-digit code from your authenticator app.</span>
        </>
      }
      action={action}
      successResult="closed"
      messages={ERROR_MESSAGES}
      submitLabel="Close permanently"
      pendingLabel="Closing..."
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
