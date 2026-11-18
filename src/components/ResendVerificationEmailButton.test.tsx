import { act, fireEvent, render, screen } from "@testing-library/react";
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

  it("shows the sent notice with title and detail", async () => {
    const action = vi.fn().mockResolvedValue({ result: "sent" });
    render(<ResendVerificationEmailButton customerId="customer-1" action={action} />);

    clickResend();

    const notice = await screen.findByRole("status");
    expect(notice).toHaveTextContent("Verification email sent.");
    expect(notice).toHaveTextContent("The customer will receive a new link in a few minutes.");
  });

  it("hides the notice when the dismiss button is clicked", async () => {
    const action = vi.fn().mockResolvedValue({ result: "sent" });
    render(<ResendVerificationEmailButton customerId="customer-1" action={action} />);

    clickResend();
    await screen.findByRole("status");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("hides the success notice after 5 seconds", async () => {
    const action = vi.fn().mockResolvedValue({ result: "sent" });
    render(<ResendVerificationEmailButton customerId="customer-1" action={action} />);

    vi.useFakeTimers();
    try {
      clickResend();
      await act(async () => {});
      act(() => vi.advanceTimersByTime(4999));
      expect(screen.getByRole("status")).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(1));
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps the error notice until it is dismissed", async () => {
    const action = vi.fn().mockResolvedValue({ result: "error" });
    render(<ResendVerificationEmailButton customerId="customer-1" action={action} />);

    vi.useFakeTimers();
    try {
      clickResend();
      await act(async () => {});
      act(() => vi.advanceTimersByTime(60000));
      expect(screen.getByRole("alert")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
