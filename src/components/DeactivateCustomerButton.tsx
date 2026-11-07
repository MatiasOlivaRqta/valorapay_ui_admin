"use client";

import { useActionState, useId, useState } from "react";

export type DeactivateCustomerState = {
  result?: "deactivated" | "CUSTOMER_ALREADY_DEACTIVATED" | "CUSTOMER_NOT_FOUND" | "error";
};

type DeactivateCustomerButtonProps = {
  customerId: string;
  customerName: string;
  action: (
    prevState: DeactivateCustomerState,
    formData: FormData,
  ) => Promise<DeactivateCustomerState>;
};

const INITIAL_STATE: DeactivateCustomerState = {};

const RESULT_MESSAGES = {
  deactivated: { role: "status", message: "Customer deactivated." },
  CUSTOMER_ALREADY_DEACTIVATED: { role: "alert", message: "This customer is already deactivated." },
  CUSTOMER_NOT_FOUND: { role: "alert", message: "This customer no longer exists." },
  error: { role: "alert", message: "Something went wrong. Please try again." },
} as const;

const BUTTON_CLASS_NAME = "h-9 shrink-0 cursor-pointer rounded-md border border-border px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";

export function DeactivateCustomerButton({ customerId, customerName, action }: DeactivateCustomerButtonProps) {
  const [open, setOpen] = useState(false);
  const confirmationId = useId();
  const [state, formAction, pending] = useActionState(async (prevState: DeactivateCustomerState, formData: FormData) => {
    const nextState = await action(prevState, formData);
    if (nextState.result === "deactivated") setOpen(false);
    return nextState;
  }, INITIAL_STATE);
  const feedback = state.result ? RESULT_MESSAGES[state.result] : undefined;

  return (
    <div>
      <button type="button" disabled={pending} aria-busy={pending} className={BUTTON_CLASS_NAME} onClick={() => setOpen(true)}>
        Deactivate
      </button>
      {open && (
        <dialog open aria-labelledby={confirmationId} className="fixed inset-0 z-50 m-auto rounded-md border border-border bg-card p-6 text-foreground shadow-lg">
          <p id={confirmationId}>Deactivate {customerName}? They will lose access.</p>
          <form action={formAction} className="mt-4 flex gap-3">
            <input type="hidden" name="customer_id" value={customerId} />
            <button type="button" disabled={pending} className={BUTTON_CLASS_NAME} onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={pending} aria-busy={pending} className={BUTTON_CLASS_NAME}>
              {pending ? "Deactivating…" : "Deactivate"}
            </button>
          </form>
          {feedback && <p role={feedback.role}>{feedback.message}</p>}
        </dialog>
      )}
      {!open && feedback && <p role={feedback.role}>{feedback.message}</p>}
    </div>
  );
}
