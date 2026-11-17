import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Activity } from "react";
import { FeeForm } from "./FeeForm";
import { RemountOnHide } from "./RemountOnHide";

function submit() {
  fireEvent.submit(screen.getByRole("button", { name: "Create fee" }).closest("form") as HTMLFormElement);
}

async function pickCustomer(email: string) {
  vi.useFakeTimers();
  fireEvent.change(screen.getByRole("combobox", { name: "Customer" }), { target: { value: email.slice(0, 3) } });
  await act(async () => {
    vi.advanceTimersByTime(300);
  });
  vi.useRealTimers();
  fireEvent.click(screen.getByRole("option", { name: email }));
}

const searchAna = () => vi.fn().mockResolvedValue([{ id: "customer-1", email: "ana@valorepay.test" }]);

describe("FeeForm customer", () => {
  it("submits the picked customer id", async () => {
    const action = vi.fn().mockResolvedValue({});
    render(<FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    submit();

    await vi.waitFor(() => expect(action).toHaveBeenCalled());
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id")).toBe("customer-1");
  });

  it("submits an empty customer id when no customer is picked", async () => {
    const action = vi.fn().mockResolvedValue({});
    render(<FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} />);

    submit();

    await vi.waitFor(() => expect(action).toHaveBeenCalled());
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id") ?? "").toBe("");
  });

  it("shows the customer field error and keeps the picked customer", async () => {
    const action = vi.fn().mockResolvedValue({
      values: { type: "DEP", method: "cvu", fee_percentage: "1.50", fee_fix: "10.00", customer_id: "customer-1", customer_email: "ana@valorepay.test" },
      fieldErrors: { customer_id: ["This customer cannot receive new fees."] },
    });
    render(<FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    submit();

    expect(await screen.findByText("This customer cannot receive new fees.")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Customer" })).toHaveValue("ana@valorepay.test");
  });

  it("clears the picked customer after saving", async () => {
    const action = vi.fn().mockResolvedValue({ saved: true });
    render(<FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    submit();

    expect(await screen.findByRole("status")).toHaveTextContent("Fee created.");
    expect(screen.getByRole("combobox", { name: "Customer" })).toHaveValue("");
  });
});

function optionValues(group: string) {
  return within(screen.getByRole("radiogroup", { name: group }))
    .getAllByRole("radio")
    .map((radio) => (radio as HTMLInputElement).value);
}

function selectedValue(group: string) {
  return (within(screen.getByRole("radiogroup", { name: group })).getByRole("radio", { checked: true }) as HTMLInputElement).value;
}

describe("FeeForm", () => {
  it("offers the allowed types and methods", () => {
    render(<FeeForm action={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} />);

    const typeOptions = optionValues("Type");
    const methodOptions = optionValues("Method");

    expect(typeOptions).toEqual(["DEP", "WDW"]);
    expect(methodOptions).toEqual(["cvu", "card", "qr"]);
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("0");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0");
  });

  it("shows the field errors and keeps the submitted values", async () => {
    const action = vi.fn().mockResolvedValue({
      values: { type: "WDW", method: "qr", fee_percentage: "1.505", fee_fix: "10.00" },
      fieldErrors: { fee_percentage: ["Enter a percentage between 0 and 100 with up to 2 decimals."] },
    });
    render(<FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} />);

    submit();

    expect(await screen.findByText("Enter a percentage between 0 and 100 with up to 2 decimals.")).toBeInTheDocument();
    expect(screen.getByLabelText("Percentage (%)")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("1.505");
    expect(selectedValue("Type")).toBe("WDW");
    expect(selectedValue("Method")).toBe("qr");
  });

  it("shows the form error", async () => {
    const action = vi.fn().mockResolvedValue({
      formError: "An active default fee already exists for this type and method.",
    });
    render(<FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} />);

    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("An active default fee already exists for this type and method.");
  });

  it("shows the success message and clears the form after saving", async () => {
    const action = vi.fn().mockResolvedValue({ saved: true });
    render(<FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} />);
    fireEvent.click(screen.getByRole("radio", { name: "Withdrawal" }));
    fireEvent.change(screen.getByLabelText("Percentage (%)"), { target: { value: "1.50" } });
    fireEvent.change(screen.getByLabelText("Fixed amount ($)"), { target: { value: "10.00" } });

    submit();

    expect(await screen.findByRole("status")).toHaveTextContent("Fee created.");
    expect(selectedValue("Type")).toBe("DEP");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("0");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0");
  });
});

describe("FeeForm success message after navigating away", () => {
  it("does not show Fee created. again when the page is hidden and shown again", async () => {
    const action = vi.fn().mockResolvedValue({ saved: true });
    const { rerender } = render(
      <Activity mode="visible"><FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} /></Activity>,
    );

    submit();
    expect(await screen.findByRole("status")).toHaveTextContent("Fee created.");

    rerender(<Activity mode="hidden"><FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} /></Activity>);
    rerender(<Activity mode="visible"><FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={vi.fn()} /></Activity>);

    expect(screen.queryByText("Fee created.")).not.toBeInTheDocument();
  });
});

describe("FeeForm account", () => {
  async function searchAccount(text: string) {
    vi.useFakeTimers();
    fireEvent.change(screen.getByRole("combobox", { name: "Account" }), { target: { value: text } });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    vi.useRealTimers();
  }

  it("searches the customer's active accounts and sends the picked one", async () => {
    const action = vi.fn().mockResolvedValue({});
    const cvusAction = vi.fn().mockResolvedValue([
      { id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa" },
      { id: "cvu-2", cvu: "0000123400000000000012", alias: null },
    ]);
    render(<FeeForm action={action} cvusAction={cvusAction} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    await searchAccount("0000");
    expect(cvusAction).toHaveBeenCalledWith("customer-1", "0000");
    expect(await screen.findByRole("option", { name: "0000123400000000000012" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "0000123400000000000011 · ana.casa" }));
    submit();

    await vi.waitFor(() => expect(action).toHaveBeenCalled());
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id")).toBe("customer-1");
    expect(formData.get("cvu_id")).toBe("cvu-1");
  });

  it("shows All accounts and the first active accounts when opening Account without typing", async () => {
    const cvusAction = vi.fn().mockResolvedValue([
      { id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa" },
      { id: "cvu-2", cvu: "0000123400000000000012", alias: null },
    ]);
    render(<FeeForm action={vi.fn()} cvusAction={cvusAction} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    fireEvent.focus(screen.getByRole("combobox", { name: "Account" }));

    const options = await screen.findAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual([
      "All accounts",
      "0000123400000000000011 · ana.casa",
      "0000123400000000000012",
    ]);
    expect(cvusAction).toHaveBeenCalledWith("customer-1", "");
  });

  it("creates the fee without an account when All accounts is picked", async () => {
    const action = vi.fn().mockResolvedValue({});
    const cvusAction = vi.fn().mockResolvedValue([{ id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa" }]);
    render(<FeeForm action={action} cvusAction={cvusAction} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    await searchAccount("0011");
    fireEvent.click(await screen.findByRole("option", { name: "0000123400000000000011 · ana.casa" }));
    fireEvent.focus(screen.getByRole("combobox", { name: "Account" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Account" }), { target: { value: "" } });
    fireEvent.click(await screen.findByRole("option", { name: "All accounts" }));
    submit();

    await vi.waitFor(() => expect(action).toHaveBeenCalled());
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id")).toBe("customer-1");
    expect(formData.get("cvu_id") ?? "").toBe("");
  });

  it("shows No accounts match. when nothing matches", async () => {
    render(<FeeForm action={vi.fn()} cvusAction={vi.fn().mockResolvedValue([])} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    await searchAccount("9999");

    expect(await screen.findByText("No accounts match.")).toBeInTheDocument();
  });

  it("shows the search error and still allows creating without an account", async () => {
    const action = vi.fn().mockResolvedValue({});
    render(<FeeForm action={action} cvusAction={vi.fn().mockRejectedValue(new Error("down"))} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    await searchAccount("0000");
    expect(await screen.findByText("Could not search accounts. Please try again.")).toBeInTheDocument();
    submit();

    await vi.waitFor(() => expect(action).toHaveBeenCalled());
    const formData = action.mock.calls[0][1] as FormData;
    expect(formData.get("customer_id")).toBe("customer-1");
    expect(formData.get("cvu_id") ?? "").toBe("");
  });

  it("shows the account field error", async () => {
    const action = vi.fn().mockResolvedValue({
      values: { type: "DEP", method: "cvu", fee_percentage: "1.50", fee_fix: "10.00", customer_id: "customer-1", customer_email: "ana@valorepay.test", cvu_id: "cvu-1", cvu_label: "0000123400000000000011 · ana.casa" },
      fieldErrors: { cvu_id: ["This account cannot receive new fees."] },
    });
    const cvusAction = vi.fn().mockResolvedValue([{ id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa" }]);
    render(<FeeForm action={action} cvusAction={cvusAction} searchAction={searchAna()} />);

    await pickCustomer("ana@valorepay.test");
    await searchAccount("0011");
    fireEvent.click(await screen.findByRole("option", { name: "0000123400000000000011 · ana.casa" }));
    submit();

    expect(await screen.findByText("This account cannot receive new fees.")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Account" })).toHaveValue("0000123400000000000011 · ana.casa");
  });
});

describe("FeeForm after navigating away", () => {
  it("starts empty after the route is hidden and shown again", async () => {
    const action = vi.fn().mockResolvedValue({
      values: { type: "WDW", method: "qr", fee_percentage: "1.50", fee_fix: "10.00", customer_id: "customer-1", customer_email: "ana@valorepay.test" },
      formError: "An active fee already exists for this customer, type and method.",
    });
    const page = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <RemountOnHide>
          <FeeForm action={action} cvusAction={vi.fn().mockResolvedValue([])} searchAction={searchAna()} />
        </RemountOnHide>
      </Activity>
    );
    const { rerender } = render(page("visible"));
    await pickCustomer("ana@valorepay.test");
    submit();
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    rerender(page("hidden"));
    rerender(page("visible"));

    expect(screen.getByRole("combobox", { name: "Customer" })).toHaveValue("");
    expect(selectedValue("Type")).toBe("DEP");
    expect(selectedValue("Method")).toBe("cvu");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("0");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
