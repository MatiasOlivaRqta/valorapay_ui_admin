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
        className="h-9 shrink-0 cursor-pointer rounded-md border border-border px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none"
      >
        {pending ? "Sending…" : "Resend verification email"}
      </button>
      {feedback && <p role={feedback.role}>{feedback.message}</p>}
    </form>
  );
}
