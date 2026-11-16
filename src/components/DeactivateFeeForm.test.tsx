import { fireEvent, render, screen, within } from "@testing-library/react";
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

describe("DeactivateFeeForm confirmation sheet", () => {
  it("hides the Deactivate fee sheet on load, opens it with the icon and closes it with Cancel", () => {
    render(<DeactivateFeeForm action={vi.fn()} />);

    expect(screen.queryByRole("dialog", { name: "Deactivate fee" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Deactivate fee" }));
    const sheet = screen.getByRole("dialog", { name: "Deactivate fee" });
    expect(within(sheet).getByLabelText("Authenticator code")).toBeInTheDocument();
    expect(within(sheet).getByRole("button", { name: "Deactivate fee" })).toHaveAttribute("type", "submit");

    fireEvent.click(within(sheet).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog", { name: "Deactivate fee" })).not.toBeInTheDocument();
  });
});

describe("DeactivateFeeForm reopening", () => {
  it("reopens without the previous error and with an empty code", async () => {
    const action = vi.fn().mockResolvedValue({ formError: "This fee is already inactive." });
    render(<DeactivateFeeForm action={action} />);
    fireEvent.click(screen.getByRole("button", { name: "Deactivate fee" }));
    fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "123456" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Deactivate fee" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Deactivate fee" })[0]);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Authenticator code")).toHaveValue("");
  });
});
