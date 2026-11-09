import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EditFeeForm } from "./EditFeeForm";

const customerFee = {
  id: "fee-1",
  type: "WDW" as const,
  method: "qr" as const,
  customer_email: "ana@valorepay.test",
  fee_percentage: 150,
  fee_fix: 123456,
};

function submit() {
  fireEvent.submit(screen.getByRole("button", { name: "Save changes" }).closest("form") as HTMLFormElement);
}

describe("EditFeeForm", () => {
  it("shows the current values with type, method and customer as read-only text", () => {
    render(<EditFeeForm fee={customerFee} action={vi.fn()} />);

    expect(screen.getByText("Withdrawal")).toBeInTheDocument();
    expect(screen.getByText("QR")).toBeInTheDocument();
    expect(screen.getByText("ana@valorepay.test")).toBeInTheDocument();
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("1.50");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("1234.56");
    expect(screen.getByLabelText("Authenticator code")).toHaveValue("");
    expect(screen.queryByLabelText("Type")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Method")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Customer" })).not.toBeInTheDocument();
  });

  it("shows the new values when the fee changes while the form stays mounted", () => {
    const { rerender } = render(<EditFeeForm fee={customerFee} action={vi.fn()} />);

    rerender(<EditFeeForm fee={{ ...customerFee, fee_percentage: 275, fee_fix: 50 }} action={vi.fn()} />);

    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("2.75");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0.50");
  });

  it("shows Default for a fee without customer", () => {
    render(<EditFeeForm fee={{ ...customerFee, customer_email: null }} action={vi.fn()} />);

    expect(screen.getByText("Default")).toBeInTheDocument();
  });

  it("submits the edited amounts and the code", async () => {
    const action = vi.fn().mockResolvedValue({});
    render(<EditFeeForm fee={customerFee} action={action} />);
    fireEvent.change(screen.getByLabelText("Percentage (%)"), { target: { value: "2.75" } });
    fireEvent.change(screen.getByLabelText("Fixed amount ($)"), { target: { value: "0.50" } });
    fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "123456" } });

    submit();

    await vi.waitFor(() => expect(action).toHaveBeenCalled());
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("fee_percentage")).toBe("2.75");
    expect(formData.get("fee_fix")).toBe("0.50");
    expect(formData.get("code")).toBe("123456");
  });

  it("shows the code error and keeps the submitted values", async () => {
    const action = vi.fn().mockResolvedValue({
      values: { fee_percentage: "2.75", fee_fix: "0.50", code: "000000" },
      fieldErrors: { code: ["The code is not valid. Try again."] },
    });
    render(<EditFeeForm fee={customerFee} action={action} />);

    submit();

    expect(await screen.findByText("The code is not valid. Try again.")).toBeInTheDocument();
    expect(screen.getByLabelText("Authenticator code")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("2.75");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0.50");
  });

  it("shows the form error", async () => {
    const action = vi.fn().mockResolvedValue({ formError: "Only active fees can be edited." });
    render(<EditFeeForm fee={customerFee} action={action} />);

    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Only active fees can be edited.");
  });
});
