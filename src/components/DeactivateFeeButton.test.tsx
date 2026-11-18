import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeactivateFeeButton } from "./DeactivateFeeButton";

function openDialog() {
  fireEvent.click(screen.getByRole("button", { name: "Deactivate fee" }));
  return screen.getByRole("dialog");
}

describe("DeactivateFeeButton", () => {
  it("sends the fee id and the authenticator code", async () => {
    const action = vi.fn().mockResolvedValue({ result: "deactivated" });
    render(<DeactivateFeeButton feeId="fee-1" action={action} />);
    const dialog = openDialog();

    fireEvent.change(within(dialog).getByLabelText("Authenticator code"), { target: { value: "123456" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Deactivate fee" }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("id")).toBe("fee-1");
    expect(formData.get("code")).toBe("123456");
  });

  it.each([
    ["INVALID_TWO_FACTOR_CODE", /code/i],
    ["TOO_MANY_TWO_FACTOR_ATTEMPTS", /too many/i],
    ["FEE_ALREADY_INACTIVE", "This fee is already inactive."],
    ["error", "Something went wrong. Please try again."],
  ])("shows the error for %s", async (result, message) => {
    render(<DeactivateFeeButton feeId="fee-1" action={vi.fn().mockResolvedValue({ result })} />);
    const dialog = openDialog();

    fireEvent.change(within(dialog).getByLabelText("Authenticator code"), { target: { value: "123456" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Deactivate fee" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
