import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { components } from "@/types/api";
import { CustomersTable } from "./CustomersTable";

const resendAction = vi.fn();
const deactivateAction = vi.fn();
const reactivateAction = vi.fn();
const editAction = vi.fn();

describe("CustomersTable", () => {
  it("shows the customer total", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[
          {
            id: "customer-1",
            type: "C",
            nick: null,
            first_name: "Ada",
            last_name: "Lovelace",
            dob: null,
            gender: null,
            is_pep: false,
            email_verified_at: null,
            email: "ada@example.com",
            active: true,
            transfer: false,
            deleted_at: null,
          },
        ]}
        total={42}
      />,
    );

    expect(screen.getByText("42 customers")).toBeInTheDocument();
  });

  it("shows the empty state when there are no customers", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction} customers={[]} total={0} />);

    expect(screen.getByText("No customers yet.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("CustomersTable with a search", () => {
  it("shows the no-results message with the searched text", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction} customers={[]} total={0} search="zzz" />);

    expect(screen.getByText('No customers match "zzz".')).toBeInTheDocument();
    expect(screen.queryByText("No customers yet.")).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("CustomersTable status and transfers", () => {
  const customer: components["schemas"]["CustomerResource"] = {
    id: "customer-1",
    type: "C",
    nick: null,
    first_name: "Ada",
    last_name: "Lovelace",
    dob: null,
    gender: null,
    is_pep: false,
    email_verified_at: null,
    email: "ada@example.com",
    active: true,
    transfer: true,
    deleted_at: null,
  };

  it("shows the transfers column", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[customer, { ...customer, id: "customer-2", transfer: false }]}
        total={2}
      />,
    );

    expect(screen.getByRole("columnheader", { name: "Transfers" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Yes" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "No" })).toBeInTheDocument();
  });

  it("shows Deleted as the status of a deleted customer", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[{ ...customer, deleted_at: "2026-02-01T10:00:00+00:00" }]}
        total={1}
      />,
    );

    expect(screen.getByRole("cell", { name: "Deleted" })).toBeInTheDocument();
    expect(screen.queryByRole("cell", { name: "Active" })).not.toBeInTheDocument();
  });

  it("shows the nick as the name of a type B customer", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[{ ...customer, type: "B", nick: "Acme", first_name: null, last_name: null }]}
        total={1}
      />,
    );

    expect(screen.getByRole("cell", { name: "Acme" })).toBeInTheDocument();
  });
});

describe("CustomersTable with filters", () => {
  it("shows the no-results message for filters", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction} customers={[]} total={0} filtered />);

    expect(screen.getByText("No customers match these filters.")).toBeInTheDocument();
    expect(screen.queryByText("No customers yet.")).not.toBeInTheDocument();
  });

  it("prefers the search message when there is a search", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction} customers={[]} total={0} search="zzz" filtered />);

    expect(screen.getByText('No customers match "zzz".')).toBeInTheDocument();
  });
});

describe("CustomersTable resend action", () => {
  const pending: components["schemas"]["CustomerResource"] = {
    id: "customer-1",
    type: "B",
    nick: "Acme",
    first_name: null,
    last_name: null,
    dob: null,
    gender: null,
    is_pep: false,
    email_verified_at: null,
    email: "acme@example.com",
    active: false,
    transfer: false,
    deleted_at: null,
  };

  it("shows the resend button only for inactive, non-deleted customers", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[
          pending,
          { ...pending, id: "customer-2", nick: "Active Co", active: true },
          { ...pending, id: "customer-3", nick: "Deleted Co", deleted_at: "2026-02-01T10:00:00+00:00" },
        ]}
        total={3}
      />,
    );

    const buttons = screen.getAllByRole("button", { name: "Resend verification email" });
    expect(buttons).toHaveLength(1);
    expect(buttons[0].closest("tr")).toHaveTextContent("Acme");
  });
});

describe("CustomersTable deactivate action", () => {
  const customer: components["schemas"]["CustomerResource"] = {
    id: "customer-1",
    type: "B",
    nick: "Acme",
    first_name: null,
    last_name: null,
    dob: null,
    gender: null,
    is_pep: false,
    email_verified_at: null,
    email: "acme@example.com",
    active: false,
    transfer: false,
    deleted_at: null,
  };

  it("shows the deactivate action only for customers that are not deleted", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[
          customer,
          { ...customer, id: "customer-2", nick: "Active Co", active: true },
          { ...customer, id: "customer-3", nick: "Deleted Co", deleted_at: "2026-02-01T10:00:00+00:00" },
        ]}
        total={3}
      />,
    );

    expect(screen.getAllByRole("button", { name: "Deactivate" })).toHaveLength(2);
  });

  it("shows only the reactivate action for a deleted customer", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[{ ...customer, deleted_at: "2026-02-01T10:00:00+00:00" }]}
        total={1}
      />,
    );

    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Reactivate"]);
  });

  it("shows the edit action only for customers that are not deleted", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[
          customer,
          { ...customer, id: "customer-2", nick: "Active Co", active: true },
          { ...customer, id: "customer-3", nick: "Deleted Co", deleted_at: "2026-02-01T10:00:00+00:00" },
        ]}
        total={3}
      />,
    );

    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(2);
  });

  it("does not show the reactivate action for customers that are not deleted", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction} editAction={editAction}
        customers={[customer, { ...customer, id: "customer-2", nick: "Active Co", active: true }]}
        total={2}
      />,
    );

    expect(screen.queryByRole("button", { name: "Reactivate" })).not.toBeInTheDocument();
  });
});
