import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Activity } from "react";
import { EditFeeForm } from "./EditFeeForm";
import { RemountOnHide } from "./RemountOnHide";

const customerFee = {
  id: "fee-1",
  type: "WDW" as const,
  method: "qr" as const,
  customer_id: "customer-1",
  customer_email: "ana@valorepay.test",
  cvu_id: "cvu-1",
  cvu: "0000123400000000000011",
  fee_percentage: 150,
  fee_fix: 123456,
};

function selectedValue(group: string) {
  return (within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", { checked: true }) as HTMLInputElement).value;
}

function submit() {
  fireEvent.submit(screen.getByRole("button", { name: "Save changes" }).closest("form") as HTMLFormElement);
}

describe("EditFeeForm", () => {
  it("prefills customer, account, type and method", () => {
    render(<EditFeeForm fee={customerFee} action={vi.fn()} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    expect(screen.getByRole("combobox", { name: "Customer" })).toHaveValue("ana@valorepay.test");
    expect(screen.getByRole("combobox", { name: "Account" })).toHaveValue("0000123400000000000011");
    expect(selectedValue("Type")).toBe("WDW");
    expect(selectedValue("Method")).toBe("qr");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("1.50");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("1234.56");
    expect(screen.getByLabelText("Authenticator code")).toHaveValue("");
  });

  it("shows the new values when the fee changes while the form stays mounted", () => {
    const { rerender } = render(<EditFeeForm fee={customerFee} action={vi.fn()} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    rerender(<EditFeeForm fee={{ ...customerFee, fee_percentage: 275, fee_fix: 50 }} action={vi.fn()} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("2.75");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0.50");
  });

  it("shows Default for a fee without customer", () => {
    render(<EditFeeForm fee={{ ...customerFee, customer_email: null }} action={vi.fn()} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    expect(screen.getByText("Default")).toBeInTheDocument();
  });

  it("submits the edited amounts and the code", async () => {
    const action = vi.fn().mockResolvedValue({});
    render(<EditFeeForm fee={customerFee} action={action} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);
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
    render(<EditFeeForm fee={customerFee} action={action} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    submit();

    expect(await screen.findByText("The code is not valid. Try again.")).toBeInTheDocument();
    expect(screen.getByLabelText("Authenticator code")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("2.75");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0.50");
  });

  it("shows the form error", async () => {
    const action = vi.fn().mockResolvedValue({ formError: "Only active fees can be edited." });
    render(<EditFeeForm fee={customerFee} action={action} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Only active fees can be edited.");
  });
});

describe("EditFeeForm confirmation sheet", () => {
  it("hides the Confirm changes sheet on load, opens it with Save changes and closes it with Cancel", () => {
    render(<EditFeeForm fee={customerFee} action={vi.fn()} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    expect(screen.queryByRole("dialog", { name: "Confirm changes" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    const sheet = screen.getByRole("dialog", { name: "Confirm changes" });
    expect(within(sheet).getByLabelText("Authenticator code")).toBeInTheDocument();
    expect(within(sheet).getByRole("button", { name: "Confirm and save" })).toHaveAttribute("type", "submit");

    fireEvent.click(within(sheet).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog", { name: "Confirm changes" })).not.toBeInTheDocument();
  });
});

describe("EditFeeForm amount errors from the server", () => {
  it("closes the Confirm changes sheet so the percentage error is visible", async () => {
    const action = vi.fn().mockResolvedValue({
      values: { fee_percentage: "1.505", fee_fix: "10.00" },
      fieldErrors: { fee_percentage: ["Enter a percentage between 0 and 100 with up to 2 decimals."] },
    });
    render(<EditFeeForm fee={customerFee} action={action} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    submit();

    expect(await screen.findByText("Enter a percentage between 0 and 100 with up to 2 decimals.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Confirm changes" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Percentage (%)")).toHaveAttribute("aria-invalid", "true");
  });

  it("keeps the sheet open when only the code is wrong", async () => {
    const action = vi.fn().mockResolvedValue({ fieldErrors: { code: ["The code is invalid."] } });
    render(<EditFeeForm fee={customerFee} action={action} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    submit();

    expect(await screen.findByText("The code is invalid.")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Confirm changes" })).toBeInTheDocument();
  });
});

describe("EditFeeForm reopening", () => {
  it("reopens the Confirm changes sheet without the previous error and with an empty code", async () => {
    const action = vi.fn().mockResolvedValue({ formError: "This fee no longer exists." });
    render(<EditFeeForm fee={customerFee} action={action} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    fireEvent.change(screen.getByLabelText("Authenticator code"), { target: { value: "123456" } });
    submit();
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole("dialog", { name: "Confirm changes" })).getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Authenticator code")).toHaveValue("");
  });
});

describe("EditFeeForm after navigating away", () => {
  it("shows the saved values after the route is hidden and shown again", async () => {
    const action = vi.fn().mockResolvedValue({ formError: "Only active fees can be edited." });
    const page = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <RemountOnHide>
          <EditFeeForm fee={customerFee} action={action} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />
        </RemountOnHide>
      </Activity>
    );
    const { rerender } = render(page("visible"));
    fireEvent.change(screen.getByLabelText("Percentage (%)"), { target: { value: "9.99" } });
    fireEvent.change(screen.getByLabelText("Fixed amount ($)"), { target: { value: "7.00" } });
    submit();
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    rerender(page("hidden"));
    rerender(page("visible"));

    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("1.50");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("1234.56");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("EditFeeForm cancel", () => {
  it("links Cancel back to the fees list", () => {
    render(<EditFeeForm fee={customerFee} action={vi.fn()} searchAction={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} />);

    expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", "/fees");
  });
});
