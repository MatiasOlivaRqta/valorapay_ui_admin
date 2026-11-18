import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReactivateFeeButton } from "./ReactivateFeeButton";

function renderButton(action = vi.fn().mockResolvedValue({ result: "reactivated" })) {
  render(<ReactivateFeeButton feeId="fee-1" feeLabel="Deposit · CVU" action={action} />);
  return action;
}

function openDialog() {
  fireEvent.click(screen.getByRole("button", { name: "Reactivate" }));
  return screen.getByRole("dialog");
}

describe("ReactivateFeeButton", () => {
  it("explains what the reactivation re-enables before sending the fee id", async () => {
    const action = renderButton();
    const dialog = openDialog();

    expect(within(dialog).getByRole("heading", { name: "Reactivate fee: Deposit · CVU" })).toBeInTheDocument();
    expect(dialog).toHaveTextContent("The fee will apply again to new operations.");
    expect(dialog).toHaveTextContent("Re-enabled: The percentage and fixed amount are charged on new operations.");
    expect(dialog).toHaveTextContent("Operations already processed keep the fee they were charged.");
    expect(action).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Reactivate fee now" }));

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
    renderButton(vi.fn().mockResolvedValue({ result }));

    fireEvent.click(within(openDialog()).getByRole("button", { name: "Reactivate fee now" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
