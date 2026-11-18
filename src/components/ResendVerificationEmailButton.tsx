"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ActionToast } from "./ActionToast";
import { IconButton } from "./IconButton";

export type ResendVerificationEmailState = {
  result?: "sent" | "pending" | "VERIFICATION_EMAIL_COOLDOWN" | "CUSTOMER_NOT_PENDING" | "error";
};

type ResendVerificationEmailButtonProps = {
  asMenuItem?: boolean;
  customerId: string;
  action: (
    prevState: ResendVerificationEmailState,
    formData: FormData,
  ) => Promise<ResendVerificationEmailState>;
};

const INITIAL_STATE: ResendVerificationEmailState = {};

const RESULT_MESSAGES = {
  sent: { role: "status", variant: "success", title: "Verification email sent.", detail: "The customer will receive a new link in a few minutes.", autoClose: true },
  pending: { role: "status", variant: "warning", title: "The link is still pending. Try again.", detail: "Wait a moment and try again.", autoClose: true },
  VERIFICATION_EMAIL_COOLDOWN: { role: "alert", variant: "warning", title: "Wait a minute before resending.", detail: "A verification email was sent recently.", autoClose: false },
  CUSTOMER_NOT_PENDING: { role: "alert", variant: "warning", title: "This customer is no longer pending verification.", detail: "There is nothing left to verify.", autoClose: false },
  error: { role: "alert", variant: "error", title: "Something went wrong. Please try again.", detail: "The email was not sent.", autoClose: false },
} as const;

export function ResendVerificationEmailButton({ customerId, action, asMenuItem = false }: ResendVerificationEmailButtonProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const [visible, setVisible] = useState(0);
  const lastResult = useRef({ state: INITIAL_STATE, id: 0 });
  const feedback = state.result ? RESULT_MESSAGES[state.result] : undefined;

  useEffect(() => {
    if (state !== lastResult.current.state) {
      lastResult.current = { state, id: lastResult.current.id + 1 };
      setVisible(feedback ? lastResult.current.id : 0);
    }
    const timer = feedback?.autoClose ? setTimeout(() => setVisible(0), 5000) : undefined;
    return () => {
      clearTimeout(timer);
      setVisible(0);
    };
  }, [state, feedback]);

  const feedbackMessage = visible && feedback ? <ActionToast key={visible} {...feedback} onDismiss={() => setVisible(0)} /> : null;

  return (
    <form action={formAction}>
      <input type="hidden" name="customer_id" value={customerId} />
      {asMenuItem ? (
        <button type="submit" role="menuitem" tabIndex={-1} disabled={pending} aria-busy={pending} className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait">Resend verification email</button>
      ) : <IconButton
        type="submit"
        disabled={pending}
        aria-busy={pending}
        label="Resend verification email"
        icon={
          <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 6 9 7 9-7" />
          </svg>
        }
      />}
      {asMenuItem && feedbackMessage ? createPortal(feedbackMessage, document.body) : feedbackMessage}
    </form>
  );
}
