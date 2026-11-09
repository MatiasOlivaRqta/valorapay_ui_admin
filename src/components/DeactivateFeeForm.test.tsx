import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DeactivateFeeForm } from "./DeactivateFeeForm";

function submit() {
  fireEvent.submit(screen.getByRole("button", { name: "Deactivate fee" }).closest("form") as HTMLFormElement);
}

describe("DeactivateFeeForm", () => {
  it("submits the authenticator code", async () => {
    const action = vi.fn().mockResolvedValue({});
    render(<DeactivateFeeForm action={action} />);
    fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "123456" } });

    submit();

    await vi.waitFor(() => expect(action).toHaveBeenCalled());
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("code")).toBe("123456");
  });

  it("shows the code error on the field", async () => {
    const action = vi.fn().mockResolvedValue({ fieldErrors: { code: ["The code is not valid. Try again."] } });
    render(<DeactivateFeeForm action={action} />);

    submit();

    expect(await screen.findByText("The code is not valid. Try again.")).toBeInTheDocument();
    expect(screen.getByLabelText("Authenticator code")).toHaveAttribute("aria-invalid", "true");
  });

  it("shows the form error", async () => {
    const action = vi.fn().mockResolvedValue({ formError: "This fee is already inactive." });
    render(<DeactivateFeeForm action={action} />);

    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("This fee is already inactive.");
  });
});
