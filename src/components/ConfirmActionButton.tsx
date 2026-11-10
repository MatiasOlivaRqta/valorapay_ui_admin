"use client";

import { useActionState, useId, useState, type AriaRole } from "react";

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

const BUTTON_CLASS_NAME = "min-h-11 shrink-0 cursor-pointer rounded-full border border-border bg-muted px-4 py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-border hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";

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
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        aria-label={triggerIcon ? label : undefined}
        title={triggerIcon ? label : undefined}
        className={triggerIcon ? `relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none ${triggerIcon === "deactivate" ? "text-destructive hover:bg-destructive/15" : "text-muted-foreground hover:bg-muted hover:text-foreground"}` : BUTTON_CLASS_NAME}
        onClick={() => setOpen(true)}
      >
        {triggerIcon ? (
          <>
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
            <span className="sr-only">{label}</span>
          </>
        ) : label}
      </button>
      {open && (
        <dialog open aria-labelledby={confirmationId} className="fixed inset-0 z-50 m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg">
          <p id={confirmationId}>{confirmation}</p>
          <form action={formAction} className="mt-4 flex flex-wrap gap-3">
            <input type="hidden" name="id" value={targetId} />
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
