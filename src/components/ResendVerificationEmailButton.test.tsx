import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ResendVerificationEmailButton } from "./ResendVerificationEmailButton";

function clickResend() {
  fireEvent.click(screen.getByRole("button", { name: "Resend verification email" }));
}

describe("ResendVerificationEmailButton", () => {
  it("sends the customer id to the action", async () => {
    const action = vi.fn().mockResolvedValue({ result: "sent" });
    render(<ResendVerificationEmailButton customerId="customer-1" action={action} />);

    clickResend();

    await screen.findByRole("status");
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id")).toBe("customer-1");
  });

  it.each([
    ["sent", "Verification email sent."],
    ["pending", "The link is still pending. Try again."],
  ])("shows the %s result", async (result, message) => {
    const action = vi.fn().mockResolvedValue({ result });
    render(<ResendVerificationEmailButton customerId="customer-1" action={action} />);

    clickResend();

    expect(await screen.findByRole("status")).toHaveTextContent(message);
  });

  it.each([
    ["VERIFICATION_EMAIL_COOLDOWN", "Wait a minute before resending."],
    ["CUSTOMER_NOT_PENDING", "This customer is no longer pending verification."],
    ["error", "Something went wrong. Please try again."],
  ])("shows the error for %s", async (result, message) => {
    const action = vi.fn().mockResolvedValue({ result });
    render(<ResendVerificationEmailButton customerId="customer-1" action={action} />);

    clickResend();

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
