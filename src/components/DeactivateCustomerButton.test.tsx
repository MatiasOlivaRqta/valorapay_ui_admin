import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeactivateCustomerButton } from "./DeactivateCustomerButton";

function openConfirmation() {
  fireEvent.click(screen.getByRole("button", { name: "Deactivate" }));
  return screen.getByRole("dialog");
}

function confirmButton(dialog: HTMLElement) {
  return within(dialog).getByRole("button", { name: "Deactivate" });
}

describe("DeactivateCustomerButton", () => {
  it("requires choosing what happens to the CVUs before deactivating", async () => {
    const action = vi.fn().mockResolvedValue({ result: "deactivated" });
    render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);

    const dialog = openConfirmation();

    expect(dialog).toHaveTextContent("Deactivate Acme? They will lose access.");
    expect(within(dialog).getByRole("radio", { name: /receive only/i })).not.toBeChecked();
    expect(within(dialog).getByRole("radio", { name: /close permanently/i })).not.toBeChecked();
    expect(confirmButton(dialog)).toBeDisabled();

    fireEvent.click(within(dialog).getByRole("radio", { name: /receive only/i }));
    fireEvent.click(confirmButton(dialog));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("id")).toBe("customer-1");
    expect(formData.get("cvu_fate")).toBe("receive_only");
    expect(formData.get("code")).toBeNull();
  });

  it("asks for the TOTP code only for the permanent close", async () => {
    const action = vi.fn().mockResolvedValue({ result: "deactivated" });
    render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);
    const dialog = openConfirmation();

    fireEvent.click(within(dialog).getByRole("radio", { name: /receive only/i }));
    expect(within(dialog).queryByLabelText("Authenticator code")).not.toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("radio", { name: /close permanently/i }));
    fireEvent.change(within(dialog).getByLabelText("Authenticator code"), { target: { value: "123456" } });
    fireEvent.click(confirmButton(dialog));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("cvu_fate")).toBe("close");
    expect(formData.get("code")).toBe("123456");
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
    ["INVALID_TWO_FACTOR_CODE", /code/i],
    ["BANK_UNAVAILABLE", /bank/i],
    ["CUSTOMER_DEACTIVATION_IN_PROGRESS", /already deactivating/i],
    ["error", "Something went wrong. Please try again."],
  ])("shows the error for %s", async (result, message) => {
    const action = vi.fn().mockResolvedValue({ result });
    render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);
    const dialog = openConfirmation();

    fireEvent.click(within(dialog).getByRole("radio", { name: /receive only/i }));
    fireEvent.click(confirmButton(dialog));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});

describe("DeactivateCustomerButton reopening", () => {
  it("reopens without the previous error and without a choice", async () => {
    const action = vi.fn().mockResolvedValue({ result: "INVALID_TWO_FACTOR_CODE" });
    render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);
    const dialog = openConfirmation();
    fireEvent.click(within(dialog).getByRole("radio", { name: /close permanently/i }));
    fireEvent.change(within(dialog).getByLabelText("Authenticator code"), { target: { value: "123456" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Deactivate" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    const reopened = openConfirmation();

    expect(within(reopened).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(reopened).getByRole("radio", { name: /close permanently/i })).not.toBeChecked();
  });
});
