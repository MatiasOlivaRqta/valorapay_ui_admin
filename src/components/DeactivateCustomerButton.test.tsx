import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeactivateCustomerButton } from "./DeactivateCustomerButton";

function openConfirmation() {
  fireEvent.click(screen.getByRole("button", { name: "Deactivate" }));
  return screen.getByRole("dialog");
}

describe("DeactivateCustomerButton", () => {
  it("asks for confirmation before deactivating", async () => {
    const action = vi.fn().mockResolvedValue({ result: "deactivated" });
    render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);

    const dialog = openConfirmation();

    expect(dialog).toHaveTextContent("Deactivate Acme? They will lose access.");
    expect(action).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Deactivate" }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id")).toBe("customer-1");
  });

  it("does not deactivate when the admin cancels", () => {
    const action = vi.fn();
    render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: "Cancel" }));

    expect(action).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each([
    ["CUSTOMER_ALREADY_DEACTIVATED", "This customer is already deactivated."],
    ["CUSTOMER_NOT_FOUND", "This customer no longer exists."],
    ["error", "Something went wrong. Please try again."],
  ])("shows the error for %s", async (result, message) => {
    const action = vi.fn().mockResolvedValue({ result });
    render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: "Deactivate" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
