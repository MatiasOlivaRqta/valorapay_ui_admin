"use client";

import { useId } from "react";
import { ActionDialog } from "./ActionDialog";

export type ChangeAliasState = {
  result?: "changed" | "ALIAS_ALREADY_TAKEN" | "VALIDATION_ERROR" | "CVU_NOT_FOUND" | "BANK_UNAVAILABLE" | "error";
};

type ChangeAliasButtonProps = {
  asMenuItem?: boolean;
  customerId: string;
  cvuId: string;
  currentAlias: string | null;
  action: (prevState: ChangeAliasState, formData: FormData) => Promise<ChangeAliasState>;
};

const ERROR_MESSAGES = {
  ALIAS_ALREADY_TAKEN: "This alias is already taken. Try another one.",
  VALIDATION_ERROR: "Use 6 to 20 lowercase letters, numbers, dots or hyphens.",
  CVU_NOT_FOUND: "This CVU no longer exists.",
  BANK_UNAVAILABLE: "The bank is not available. Please try again later.",
  error: "Something went wrong. Please try again.",
};

export function ChangeAliasButton({ customerId, cvuId, currentAlias, action, asMenuItem = false }: ChangeAliasButtonProps) {
  const aliasId = useId();
  const hintId = useId();

  return (
    <ActionDialog<ChangeAliasState>
      triggerStyle={asMenuItem ? "menuitem" : "default"}
      triggerLabel="Change alias"
      triggerIcon={
        <svg aria-hidden="true" className={asMenuItem ? "size-[18px] shrink-0 text-muted-foreground" : "size-5"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {asMenuItem ? <><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" /></> : <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>}
        </svg>
      }
      appearance="editor"
      triggerPending={false}
      title="Change alias"
      description={<>Change the alias for this CVU.</>}
      action={action}
      successResult="changed"
      messages={ERROR_MESSAGES}
      submitLabel="Save"
      pendingLabel="Saving…"
    >
      {(state, pending) => (
        <>
          <div className="min-w-0 space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <label htmlFor={aliasId} className="text-sm font-semibold">Alias</label>
            </div>
            <input
              id={aliasId}
              name="alias"
              defaultValue={currentAlias ?? ""}
              type="text"
              placeholder="e.g. acme.pagos"
              autoComplete="off"
              spellCheck={false}
              disabled={pending}
              aria-describedby={hintId}
              aria-invalid={Boolean(state.result && state.result !== "changed")}
              className="min-h-12 w-full min-w-0 rounded-2xl border border-border bg-muted px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-invalid:border-destructive"
            />
            <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
              6 to 20 lowercase letters, numbers, dots or hyphens.
            </p>
          </div>
          <input type="hidden" name="customerId" value={customerId} />
          <input type="hidden" name="cvuId" value={cvuId} />
        </>
      )}
    </ActionDialog>
  );
}
