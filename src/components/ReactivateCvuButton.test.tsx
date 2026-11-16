import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReactivateCvuButton, type ReactivateCvuState } from "./ReactivateCvuButton";

function renderButton(action: (prevState: ReactivateCvuState, formData: FormData) => Promise<ReactivateCvuState>) {
  render(<ReactivateCvuButton customerId="customer-1" cvuId="cvu-1" cvuNumber="0000123400000000000011" action={action} />);
}

function openConfirmation() {
  fireEvent.click(screen.getByRole("button", { name: "Reactivate CVU" }));
  return screen.getByRole("dialog");
}

describe("ReactivateCvuButton", () => {
  it("asks for confirmation before reactivating", async () => {
    const action = vi.fn().mockResolvedValue({ result: "reactivated" });
    renderButton(action);

    const dialog = openConfirmation();

    expect(action).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Reactivate" }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customerId")).toBe("customer-1");
    expect(formData.get("cvuId")).toBe("cvu-1");
  });

  it("does not reactivate when the admin cancels", () => {
    const action = vi.fn();
    renderButton(action);

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: "Cancel" }));

    expect(action).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes the dialog once reactivated", async () => {
    renderButton(vi.fn().mockResolvedValue({ result: "reactivated" }));

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: "Reactivate" }));

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("shows the error when the customer is deactivated", async () => {
    renderButton(vi.fn().mockResolvedValue({ result: "CUSTOMER_DEACTIVATED" }));

    fireEvent.click(within(openConfirmation()).getByRole("button", { name: "Reactivate" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/deactivated/i);
  });
});

describe("ReactivateCvuButton reopening", () => {
  it("reopens without the previous error", async () => {
    renderButton(vi.fn().mockResolvedValue({ result: "error" }));
    const dialog = openConfirmation();
    fireEvent.click(within(dialog).getByRole("button", { name: "Reactivate" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    const reopened = openConfirmation();

    expect(within(reopened).queryByRole("alert")).not.toBeInTheDocument();
  });
});
