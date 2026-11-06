import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CustomerForm } from "./CustomerForm";

const action = vi.fn();

describe("CustomerForm", () => {
  it("shows the personal fields for type C", () => {
    render(<CustomerForm action={action} />);

    expect(screen.getByLabelText("First name")).toBeInTheDocument();
    expect(screen.getByLabelText("Last name")).toBeInTheDocument();
    expect(screen.getByLabelText("Date of birth")).toBeInTheDocument();
    expect(screen.getByLabelText("Gender")).toBeInTheDocument();
    expect(screen.getByLabelText("Politically exposed person")).toBeInTheDocument();
    expect(screen.queryByLabelText("Nick")).not.toBeInTheDocument();
  });

  it("shows only the nick for type B", () => {
    render(<CustomerForm action={action} />);

    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "B" } });

    expect(screen.getByLabelText("Nick")).toBeInTheDocument();
    expect(screen.queryByLabelText("First name")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
  });

  it("shows the API field errors and keeps the submitted values", async () => {
    const failingAction = vi.fn().mockResolvedValue({
      values: { email: "taken@valorepay.test", nick: "Acme" },
      fieldErrors: { email: ["The email has already been taken."] },
    });
    render(<CustomerForm action={failingAction} />);
    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "B" } });

    fireEvent.submit(screen.getByRole("button", { name: "Create customer" }).closest("form") as HTMLFormElement);

    expect(await screen.findByText("The email has already been taken.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveValue("taken@valorepay.test");
    expect(screen.getByLabelText("Type")).toHaveValue("B");
    expect(screen.getByLabelText("Nick")).toHaveValue("Acme");
  });
});
