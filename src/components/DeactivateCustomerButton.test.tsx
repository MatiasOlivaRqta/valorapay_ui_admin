import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeactivateCustomerButton } from "./DeactivateCustomerButton";

const RECEIVE_ONLY = /receive-only mode/i;
const PERMANENT = /permanent closure/i;
const RECEIVE_ONLY_LABEL = "Deactivate temporarily (Receive only)";
const PERMANENT_LABEL = "Close accounts permanently";

function openConfirmation() {
  fireEvent.click(screen.getByRole("button", { name: "Deactivate customer…" }));
  return screen.getByRole("dialog");
}

function renderButton(action = vi.fn().mockResolvedValue({ result: "deactivated" })) {
  render(<DeactivateCustomerButton customerId="customer-1" customerName="Acme" action={action} />);
  return action;
}

describe("DeactivateCustomerButton", () => {
  it("shows the receive-only and permanent closure options with their reversibility tags", () => {
    renderButton();
    const dialog = openConfirmation();

    expect(within(dialog).getByRole("heading", { name: "Deactivate customer: Acme" })).toBeInTheDocument();
    expect(dialog).toHaveTextContent("The customer will temporarily lose access to the portal.");
    expect(within(dialog).getByRole("radio", { name: RECEIVE_ONLY }).closest("label")).toHaveTextContent("Reversible");
    expect(within(dialog).getByRole("radio", { name: PERMANENT }).closest("label")).toHaveTextContent("Irreversible");
  });

  it("preselects receive-only when opened", async () => {
    const action = renderButton();
    const dialog = openConfirmation();

    expect(within(dialog).getByRole("radio", { name: RECEIVE_ONLY })).toBeChecked();
    fireEvent.click(within(dialog).getByRole("button", { name: RECEIVE_ONLY_LABEL }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("id")).toBe("customer-1");
    expect(formData.get("cvu_fate")).toBe("receive_only");
    expect(formData.get("code")).toBeNull();
  });

  it("changes the confirm label with the chosen option", () => {
    renderButton();
    const dialog = openConfirmation();

    expect(within(dialog).getByRole("button", { name: RECEIVE_ONLY_LABEL })).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("radio", { name: PERMANENT }));

    expect(within(dialog).getByRole("button", { name: PERMANENT_LABEL })).toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: RECEIVE_ONLY_LABEL })).not.toBeInTheDocument();
  });

  it("asks for the TOTP code only for the permanent close", async () => {
    const action = renderButton();
    const dialog = openConfirmation();

    expect(within(dialog).queryByLabelText("Authenticator code")).not.toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("radio", { name: PERMANENT }));
    expect(within(dialog).queryByRole("textbox", { name: /type/i })).not.toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText("Authenticator code"), { target: { value: "123456" } });
    fireEvent.click(within(dialog).getByRole("button", { name: PERMANENT_LABEL }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("cvu_fate")).toBe("close");
    expect(formData.get("code")).toBe("123456");
  });

  it("does not deactivate when the admin cancels", () => {
    const action = renderButton(vi.fn());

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
    renderButton(vi.fn().mockResolvedValue({ result }));

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: RECEIVE_ONLY_LABEL }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});

describe("DeactivateCustomerButton reopening", () => {
  it("reopens without the previous error and with receive-only preselected", async () => {
    renderButton(vi.fn().mockResolvedValue({ result: "INVALID_TWO_FACTOR_CODE" }));
    const dialog = openConfirmation();
    fireEvent.click(within(dialog).getByRole("radio", { name: PERMANENT }));
    fireEvent.change(within(dialog).getByLabelText("Authenticator code"), { target: { value: "123456" } });
    fireEvent.click(within(dialog).getByRole("button", { name: PERMANENT_LABEL }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    const reopened = openConfirmation();

    expect(within(reopened).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(reopened).getByRole("radio", { name: RECEIVE_ONLY })).toBeChecked();
  });
});
