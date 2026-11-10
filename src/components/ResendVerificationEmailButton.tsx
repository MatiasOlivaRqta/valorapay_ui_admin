"use client";

import { useActionState } from "react";

export type ResendVerificationEmailState = {
  result?: "sent" | "pending" | "VERIFICATION_EMAIL_COOLDOWN" | "CUSTOMER_NOT_PENDING" | "error";
};

type ResendVerificationEmailButtonProps = {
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

export function ResendVerificationEmailButton({ customerId, action }: ResendVerificationEmailButtonProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const feedback = state.result ? RESULT_MESSAGES[state.result] : undefined;

  return (
    <form action={formAction}>
      <input type="hidden" name="customer_id" value={customerId} />
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        aria-label="Resend verification email"
        title="Resend verification email"
        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none"
      >
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 6 9 7 9-7" />
        </svg>
      </button>
      {feedback && <p role={feedback.role}>{feedback.message}</p>}
    </form>
  );
}
