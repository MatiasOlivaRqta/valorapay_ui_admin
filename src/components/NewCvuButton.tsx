"use client";

import { useId } from "react";
import { ActionDialog } from "./ActionDialog";

export type NewCvuState = {
  result?: "created" | "ALIAS_ALREADY_TAKEN" | "VALIDATION_ERROR" | "CUSTOMER_NOT_ACTIVE" | "CUSTOMER_WITHOUT_TAX_ID" | "CUSTOMER_NOT_FOUND" | "BANK_UNAVAILABLE" | "error";
};

type NewCvuButtonProps = {
  customerId: string;
  customerName: string;
  active: boolean;
  action: (prevState: NewCvuState, formData: FormData) => Promise<NewCvuState>;
};

const ERROR_MESSAGES = {
  ALIAS_ALREADY_TAKEN: "This alias is already taken. Try another one or leave it empty.",
  VALIDATION_ERROR: "Use 6 to 20 lowercase letters, numbers, dots or hyphens.",
  CUSTOMER_NOT_ACTIVE: "This customer is not active.",
  CUSTOMER_WITHOUT_TAX_ID: "This customer has no CUIT yet, so a CVU can't be opened.",
  CUSTOMER_NOT_FOUND: "This customer no longer exists.",
  BANK_UNAVAILABLE: "The bank is not available. Please try again later.",
  error: "Something went wrong. Please try again.",
};

export function NewCvuButton({ customerId, customerName, active, action }: NewCvuButtonProps) {
  const aliasId = useId();
  const hintId = useId();
  if (!active) return null;

  return (
    <ActionDialog<NewCvuState>
      triggerLabel="New CVU"
      triggerIcon={
        <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      }
      appearance="editor"
      triggerStyle="primary"
      title="New CVU"
      description={<>Opens a new account in Bank A for {customerName}.</>}
      action={action}
      successResult="created"
      messages={ERROR_MESSAGES}
      submitLabel="Create CVU"
      pendingLabel="Creating…"
    >
      {(state, pending) => (
        <>
          <div className="min-w-0 space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor={aliasId} className="text-sm font-semibold">Alias</label>
              <span className="text-xs text-muted-foreground">Optional</span>
            </div>
            <input
              id={aliasId}
              name="alias"
              type="text"
              placeholder="e.g. acme.pagos"
              autoComplete="off"
              spellCheck={false}
              disabled={pending}
              aria-describedby={hintId}
              aria-invalid={Boolean(state.result && state.result !== "created")}
              className="min-h-12 w-full min-w-0 rounded-2xl border border-border bg-muted px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-invalid:border-destructive"
            />
            <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
              6–20 lowercase letters, numbers, dots or hyphens. Leave it empty and we&apos;ll generate one, like <span className="text-foreground">rio.mesa.nube</span>.
            </p>
          </div>
          <input type="hidden" name="customerId" value={customerId} />
        </>
      )}
    </ActionDialog>
  );
}
