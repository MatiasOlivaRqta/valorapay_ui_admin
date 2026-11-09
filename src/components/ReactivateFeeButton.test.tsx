import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReactivateFeeButton } from "./ReactivateFeeButton";

function confirmReactivation() {
  fireEvent.click(screen.getByRole("button", { name: "Reactivate" }));
  const dialog = screen.getByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Reactivate" }));
  return dialog;
}

describe("ReactivateFeeButton", () => {
  it("asks for confirmation and sends the fee id", async () => {
    const action = vi.fn().mockResolvedValue({ result: "reactivated" });
    render(<ReactivateFeeButton feeId="fee-1" action={action} />);

    fireEvent.click(screen.getByRole("button", { name: "Reactivate" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("Reactivate this fee? It will apply again.");
    expect(action).not.toHaveBeenCalled();

    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Reactivate" }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    expect((action.mock.calls[0][1] as FormData).get("id")).toBe("fee-1");
  });

  it.each([
    ["FEE_ALREADY_ACTIVE", "This fee is already active."],
    ["ACTIVE_FEE_ALREADY_EXISTS", "Another active fee already exists for this customer, type and method."],
    ["CUSTOMER_NOT_ELIGIBLE", "This customer cannot have active fees."],
    ["FEE_NOT_FOUND", "This fee no longer exists."],
    ["error", "Something went wrong. Please try again."],
  ])("shows the %s error", async (result, message) => {
    const action = vi.fn().mockResolvedValue({ result });
    render(<ReactivateFeeButton feeId="fee-1" action={action} />);

    confirmReactivation();

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
