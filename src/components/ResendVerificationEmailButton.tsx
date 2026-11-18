"use client";

import { useActionState } from "react";
import { createPortal } from "react-dom";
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
  sent: { role: "status", message: "Verification email sent." },
  pending: { role: "status", message: "The link is still pending. Try again." },
  VERIFICATION_EMAIL_COOLDOWN: { role: "alert", message: "Wait a minute before resending." },
  CUSTOMER_NOT_PENDING: { role: "alert", message: "This customer is no longer pending verification." },
  error: { role: "alert", message: "Something went wrong. Please try again." },
} as const;

export function ResendVerificationEmailButton({ customerId, action, asMenuItem = false }: ResendVerificationEmailButtonProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const feedback = state.result ? RESULT_MESSAGES[state.result] : undefined;
  const feedbackMessage = feedback && <p role={feedback.role} className={asMenuItem ? "fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-border bg-card p-4 text-sm text-foreground shadow-lg" : undefined}>{feedback.message}</p>;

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
