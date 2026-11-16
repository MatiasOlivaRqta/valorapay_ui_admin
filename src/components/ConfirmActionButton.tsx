"use client";

import type { AriaRole } from "react";
import { ActionDialog } from "./ActionDialog";

type ConfirmActionButtonProps<State extends { result?: string }> = {
  targetId: string;
  action: (prevState: State, formData: FormData) => Promise<State>;
  label: string;
  triggerIcon?: "deactivate" | "reactivate";
  pendingLabel: string;
  confirmation: string;
  successResult: NonNullable<State["result"]>;
  messages: Partial<Record<NonNullable<State["result"]>, { role: AriaRole; message: string }>>;
};

export function ConfirmActionButton<State extends { result?: string }>({
  targetId,
  action,
  label,
  triggerIcon,
  pendingLabel,
  confirmation,
  successResult,
  messages,
}: ConfirmActionButtonProps<State>) {
  return (
    <ActionDialog<State>
      triggerLabel={label}
      triggerIcon={triggerIcon ? (
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {triggerIcon === "deactivate" ? (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="m5.6 5.6 12.8 12.8" />
            </>
          ) : (
            <>
              <path d="M3 11a9 9 0 1 1 2.6 7.4" />
              <path d="M3 4v7h7" />
            </>
          )}
        </svg>
      ) : undefined}
      tone={triggerIcon === "deactivate" ? "destructive" : "default"}
      title={confirmation}
      action={action}
      successResult={successResult}
      messages={messages}
      submitLabel={label}
      pendingLabel={pendingLabel}
      appearance="confirmation"
    >
      {() => <input type="hidden" name="id" value={targetId} />}
    </ActionDialog>
  );
}
