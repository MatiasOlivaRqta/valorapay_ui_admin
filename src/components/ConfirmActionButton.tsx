"use client";

import { useActionState, useId, useState, type AriaRole } from "react";

type ConfirmActionButtonProps<State extends { result?: string }> = {
  customerId: string;
  action: (prevState: State, formData: FormData) => Promise<State>;
  label: string;
  pendingLabel: string;
  confirmation: string;
  successResult: NonNullable<State["result"]>;
  messages: Partial<Record<NonNullable<State["result"]>, { role: AriaRole; message: string }>>;
};

const BUTTON_CLASS_NAME = "h-9 shrink-0 cursor-pointer rounded-md border border-border px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";

export function ConfirmActionButton<State extends { result?: string }>({
  customerId,
  action,
  label,
  pendingLabel,
  confirmation,
  successResult,
  messages,
}: ConfirmActionButtonProps<State>) {
  const [open, setOpen] = useState(false);
  const confirmationId = useId();
  const [state, formAction, pending] = useActionState<State, FormData>(async (prevState: State, formData: FormData) => {
    const nextState = await action(prevState, formData);
    if (nextState.result === successResult) setOpen(false);
    return nextState;
  }, {} as Awaited<State>);
  const feedback = state.result && state.result !== successResult ? messages[state.result as NonNullable<State["result"]>] : undefined;

  return (
    <div>
      <button type="button" disabled={pending} aria-busy={pending} className={BUTTON_CLASS_NAME} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <dialog open aria-labelledby={confirmationId} className="fixed inset-0 z-50 m-auto rounded-md border border-border bg-card p-6 text-foreground shadow-lg">
          <p id={confirmationId}>{confirmation}</p>
          <form action={formAction} className="mt-4 flex gap-3">
            <input type="hidden" name="customer_id" value={customerId} />
            <button type="button" disabled={pending} className={BUTTON_CLASS_NAME} onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={pending} aria-busy={pending} className={BUTTON_CLASS_NAME}>
              {pending ? pendingLabel : label}
            </button>
          </form>
          {feedback && <p role={feedback.role}>{feedback.message}</p>}
        </dialog>
      )}
      {!open && feedback && <p role={feedback.role}>{feedback.message}</p>}
    </div>
  );
}
