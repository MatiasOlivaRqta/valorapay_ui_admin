import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeactivateCvuButton, type DeactivateCvuState } from "./DeactivateCvuButton";

function renderButton(action: (prevState: DeactivateCvuState, formData: FormData) => Promise<DeactivateCvuState>) {
  render(<DeactivateCvuButton customerId="customer-1" cvuId="cvu-1" cvuNumber="0000123400000000000011" action={action} />);
}

function openDialog() {
  fireEvent.click(screen.getByRole("button", { name: "Deactivate CVU" }));
  return screen.getByRole("dialog");
}

function submitCode(dialog: HTMLElement, code = "123456") {
  fireEvent.change(within(dialog).getByLabelText("Authenticator code"), { target: { value: code } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Deactivate" }));
}

describe("DeactivateCvuButton", () => {
  it("hides the dialog on load, opens it with the icon and closes it with Cancel", () => {
    renderButton(vi.fn());

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const dialog = openDialog();
    expect(within(dialog).getByLabelText("Authenticator code")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("submits the customer, the CVU and the authenticator code", async () => {
    const action = vi.fn().mockResolvedValue({ result: "deactivated" });
    renderButton(action);

    submitCode(openDialog());

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customerId")).toBe("customer-1");
    expect(formData.get("cvuId")).toBe("cvu-1");
    expect(formData.get("code")).toBe("123456");
  });

  it("closes the dialog once deactivated", async () => {
    renderButton(vi.fn().mockResolvedValue({ result: "deactivated" }));

    submitCode(openDialog());

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it.each([
    ["INVALID_TWO_FACTOR_CODE", /code/i],
    ["CVU_ALREADY_INACTIVE", /already inactive/i],
  ])("shows the error for %s", async (result, message) => {
    renderButton(vi.fn().mockResolvedValue({ result }));

    submitCode(openDialog());

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});

describe("DeactivateCvuButton reopening", () => {
  it("reopens without the previous error", async () => {
    renderButton(vi.fn().mockResolvedValue({ result: "INVALID_TWO_FACTOR_CODE" }));
    const dialog = openDialog();
    submitCode(dialog);
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    const reopened = openDialog();

    expect(within(reopened).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(reopened).getByLabelText("Authenticator code")).toHaveValue("");
  });
});
