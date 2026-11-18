import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReactivateCustomerButton } from "./ReactivateCustomerButton";

function openConfirmation() {
  fireEvent.click(screen.getByRole("button", { name: "Reactivate" }));
  return screen.getByRole("dialog");
}

describe("ReactivateCustomerButton", () => {
  it("asks for confirmation before reactivating", async () => {
    const action = vi.fn().mockResolvedValue({ result: "reactivated" });
    render(<ReactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);

    const dialog = openConfirmation();

    expect(within(dialog).getByRole("heading", { name: "Reactivate customer: Acme" })).toBeInTheDocument();
    expect(dialog).toHaveTextContent("The customer will recover full access to the portal and services.");
    expect(dialog).toHaveTextContent("Re-enabled: Outgoing transfers, withdrawals and login access.");
    expect(dialog).toHaveTextContent("Their CVUs will be operational again immediately.");
    expect(action).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Reactivate customer now" }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("id")).toBe("customer-1");
  });

  it("does not reactivate when the admin cancels", () => {
    const action = vi.fn();
    render(<ReactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: "Cancel" }));

    expect(action).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each([
    ["CUSTOMER_NOT_DEACTIVATED", "This customer is not deactivated."],
    ["CUSTOMER_NOT_FOUND", "This customer no longer exists."],
    ["error", "Something went wrong. Please try again."],
  ])("shows the error for %s", async (result, message) => {
    const action = vi.fn().mockResolvedValue({ result });
    render(<ReactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: "Reactivate customer now" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});

describe("ReactivateCustomerButton reopening", () => {
  it("reopens without the previous error", async () => {
    const action = vi.fn().mockResolvedValue({ result: "error" });
    render(<ReactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);
    const dialog = openConfirmation();
    fireEvent.click(within(dialog).getByRole("button", { name: "Reactivate customer now" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));
    const reopened = openConfirmation();

    expect(within(reopened).queryByRole("alert")).not.toBeInTheDocument();
  });
});
