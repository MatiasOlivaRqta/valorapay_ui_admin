import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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

    fireEvent.click(screen.getByRole("radio", { name: "Business" }));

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
    fireEvent.click(screen.getByRole("radio", { name: "Business" }));

    fireEvent.submit(screen.getByRole("button", { name: "Create customer" }).closest("form") as HTMLFormElement);

    expect(await screen.findByText("The email has already been taken.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Email")).toHaveValue("taken@valorepay.test");
    expect(screen.getByRole("radio", { name: "Business" })).toBeChecked();
    expect(screen.getByLabelText("Nick")).toHaveValue("Acme");
  });

  describe("date of birth limit", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it("does not allow a date of birth later than 18 years ago", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 10, 8, 12));
      render(<CustomerForm action={action} />);

      expect(screen.getByLabelText("Date of birth")).toHaveAttribute("max", "2008-11-08");
    });

    it("limits the date of birth to March 1st when today is February 29th and 18 years ago was not a leap year", () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2028, 1, 29, 12));
      render(<CustomerForm action={action} />);

      expect(screen.getByLabelText("Date of birth")).toHaveAttribute("max", "2010-03-01");
    });
  });
});

describe("CustomerForm read-only", () => {
  it("shows the customer data locked and without a save button when read-only", () => {
    render(
      <CustomerForm
        action={action}
        readOnly
        initialValues={{ type: "C", email: "ada@example.com", first_name: "Ada", last_name: "Lovelace" }}
        submitLabel="Save changes"
      />,
    );

    expect(screen.getByLabelText("First name")).toHaveValue("Ada");
    expect(screen.getByLabelText("First name")).toBeDisabled();
    expect(screen.getByLabelText("Last name")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
  });
});
