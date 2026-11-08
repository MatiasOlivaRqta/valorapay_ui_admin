import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { components } from "@/types/api";
import { EditCustomerButton } from "./EditCustomerButton";

const customer: components["schemas"]["CustomerResource"] = {
  id: "customer-1",
  type: "B",
  nick: "Acme",
  first_name: null,
  last_name: null,
  dob: null,
  gender: null,
  is_pep: false,
  email: "acme@example.com",
  email_verified_at: null,
  active: true,
  transfer: true,
  deleted_at: null,
};

function openModal() {
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  return screen.getByRole("dialog");
}

describe("EditCustomerButton", () => {
  it("opens the modal with the customer data", () => {
    render(<EditCustomerButton customer={customer} action={vi.fn()} />);

    const dialog = openModal();

    expect(dialog).toHaveTextContent("Edit customer");
    expect(within(dialog).getByLabelText("Type")).toHaveValue("B");
    expect(within(dialog).getByLabelText("Email")).toHaveValue("acme@example.com");
    expect(within(dialog).getByLabelText("Nick")).toHaveValue("Acme");
  });

  it("closes without saving when the admin cancels", () => {
    const action = vi.fn();
    render(<EditCustomerButton customer={customer} action={action} />);

    fireEvent.click(within(openModal()).getByRole("button", { name: "Cancel" }));

    expect(action).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("saves the changed data and closes the modal", async () => {
    const action = vi.fn().mockResolvedValue({ saved: true });
    render(<EditCustomerButton customer={customer} action={action} />);
    const dialog = openModal();

    fireEvent.change(within(dialog).getByLabelText("Nick"), { target: { value: "Acme Corp" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));

    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id")).toBe("customer-1");
    expect(formData.get("nick")).toBe("Acme Corp");
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("shows the notice after saving with a new email", async () => {
    const action = vi.fn().mockResolvedValue({ saved: true, notice: "A confirmation link was sent to the new email." });
    render(<EditCustomerButton customer={customer} action={action} />);
    const dialog = openModal();

    fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: "corp@example.com" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("status")).toHaveTextContent("A confirmation link was sent to the new email.");
  });

  it("shows no notice after saving without a new email", async () => {
    const action = vi.fn().mockResolvedValue({ saved: true });
    render(<EditCustomerButton customer={customer} action={action} />);

    fireEvent.click(within(openModal()).getByRole("button", { name: "Save changes" }));

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows the field errors and keeps what the admin typed", async () => {
    const action = vi.fn().mockResolvedValue({
      values: { type: "B", email: "taken@example.com", nick: "Acme Corp" },
      fieldErrors: { email: ["The email has already been taken."] },
    });
    render(<EditCustomerButton customer={customer} action={action} />);
    const dialog = openModal();

    fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: "taken@example.com" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));

    expect(await within(dialog).findByText("The email has already been taken.")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Email")).toHaveValue("taken@example.com");
    expect(within(dialog).getByLabelText("Nick")).toHaveValue("Acme Corp");
  });
});
