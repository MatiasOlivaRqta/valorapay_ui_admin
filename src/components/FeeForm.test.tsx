import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FeeForm } from "./FeeForm";

function submit() {
  fireEvent.submit(screen.getByRole("button", { name: "Create fee" }).closest("form") as HTMLFormElement);
}

describe("FeeForm", () => {
  it("offers the allowed types and methods", () => {
    render(<FeeForm action={vi.fn()} />);

    const typeOptions = Array.from((screen.getByLabelText("Type") as HTMLSelectElement).options).map((option) => option.value);
    const methodOptions = Array.from((screen.getByLabelText("Method") as HTMLSelectElement).options).map((option) => option.value);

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
    render(<FeeForm action={action} />);

    submit();

    expect(await screen.findByText("Enter a percentage between 0 and 100 with up to 2 decimals.")).toBeInTheDocument();
    expect(screen.getByLabelText("Percentage (%)")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("1.505");
    expect(screen.getByLabelText("Type")).toHaveValue("WDW");
    expect(screen.getByLabelText("Method")).toHaveValue("qr");
  });

  it("shows the form error", async () => {
    const action = vi.fn().mockResolvedValue({
      formError: "An active default fee already exists for this type and method.",
    });
    render(<FeeForm action={action} />);

    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("An active default fee already exists for this type and method.");
  });

  it("shows the success message and clears the form after saving", async () => {
    const action = vi.fn().mockResolvedValue({ saved: true });
    render(<FeeForm action={action} />);
    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "WDW" } });
    fireEvent.change(screen.getByLabelText("Percentage (%)"), { target: { value: "1.50" } });
    fireEvent.change(screen.getByLabelText("Fixed amount ($)"), { target: { value: "10.00" } });

    submit();

    expect(await screen.findByRole("status")).toHaveTextContent("Fee created.");
    expect(screen.getByLabelText("Type")).toHaveValue("DEP");
    expect(screen.getByLabelText("Percentage (%)")).toHaveValue("0");
    expect(screen.getByLabelText("Fixed amount ($)")).toHaveValue("0");
  });
});
