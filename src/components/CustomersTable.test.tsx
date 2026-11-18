import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { components } from "@/types/api";
import { CustomersTable } from "./CustomersTable";

const resendAction = vi.fn();
const deactivateAction = vi.fn();
const reactivateAction = vi.fn();

describe("CustomersTable", () => {
  it("shows the customer total", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction}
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
            cvu_creation_failed: false,
          },
        ]}
        total={42}
      />,
    );

    expect(screen.getByText("42 customers")).toBeInTheDocument();
  });

  it("shows the empty state when there are no customers", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} customers={[]} total={0} />);

    expect(screen.getByText("No customers yet.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("CustomersTable with a search", () => {
  it("shows the no-results message with the searched text", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} customers={[]} total={0} search="zzz" />);

    expect(screen.getByText('No customers match "zzz".')).toBeInTheDocument();
    expect(screen.queryByText("No customers yet.")).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("CustomersTable status and transfers", () => {
  const customer: components["schemas"]["CustomerListResource"] = {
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
    cvu_creation_failed: false,
  };

  it('shows "CVU missing" only for customers whose CVU creation failed', () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[
          { ...customer, cvu_creation_failed: true },
          { ...customer, id: "customer-2", first_name: "Grace", last_name: "Hopper", cvu_creation_failed: false },
        ]}
        total={2}
      />,
    );

    const rows = screen.getAllByRole("row");
    expect(within(rows[1]).getByText("CVU missing")).toBeInTheDocument();
    expect(within(rows[2]).queryByText("CVU missing")).not.toBeInTheDocument();
  });

  it("shows the transfers column", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[customer, { ...customer, id: "customer-2", transfer: false }]}
        total={2}
      />,
    );

    expect(screen.getByRole("columnheader", { name: "Transfers" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Yes" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "No" })).toBeInTheDocument();
  });

  it("shows Deactivated as the status of a deactivated customer", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[{ ...customer, deleted_at: "2026-02-01T10:00:00+00:00" }]}
        total={1}
      />,
    );

    expect(screen.getByRole("cell", { name: "Deactivated" })).toBeInTheDocument();
    expect(screen.queryByRole("cell", { name: "Deleted" })).not.toBeInTheDocument();
  });

  it("shows the nick as the name of a type B customer", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[{ ...customer, type: "B", nick: "Acme", first_name: null, last_name: null }]}
        total={1}
      />,
    );

    expect(screen.getByRole("cell", { name: "Acme" })).toBeInTheDocument();
  });
});

describe("CustomersTable with filters", () => {
  it("shows the no-results message for filters", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} customers={[]} total={0} filtered />);

    expect(screen.getByText("No customers match these filters.")).toBeInTheDocument();
    expect(screen.queryByText("No customers yet.")).not.toBeInTheDocument();
  });

  it("prefers the search message when there is a search", () => {
    render(<CustomersTable resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction} customers={[]} total={0} search="zzz" filtered />);

    expect(screen.getByText('No customers match "zzz".')).toBeInTheDocument();
  });
});

describe("CustomersTable resend action", () => {
  const pending: components["schemas"]["CustomerListResource"] = {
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
    cvu_creation_failed: false,
  };

  it("shows the resend button only for inactive, non-deleted customers", () => {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction}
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
  const customer: components["schemas"]["CustomerListResource"] = {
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
    cvu_creation_failed: false,
  };

  it("hides Deactivate and Reactivate for an inactive customer, keeping View and resend", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[customer]}
        total={1}
      />,
    );

    const row = within(screen.getByText("Acme").closest("tr") as HTMLTableRowElement);
    expect(row.queryByRole("button", { name: "Deactivate" })).not.toBeInTheDocument();
    expect(row.queryByRole("button", { name: "Reactivate" })).not.toBeInTheDocument();
    expect(row.getByRole("link", { name: "View" })).toBeInTheDocument();
    expect(row.getByRole("button", { name: "Resend verification email" })).toBeInTheDocument();
  });

  it("shows Deactivate for an active customer and Reactivate for a deleted one", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[
          { ...customer, id: "customer-2", nick: "Active Co", active: true },
          { ...customer, id: "customer-3", nick: "Deleted Co", deleted_at: "2026-02-01T10:00:00+00:00" },
        ]}
        total={2}
      />,
    );

    const active = within(screen.getByText("Active Co").closest("tr") as HTMLTableRowElement);
    expect(active.getByRole("button", { name: "Deactivate" })).toBeInTheDocument();
    expect(active.queryByRole("button", { name: "Reactivate" })).not.toBeInTheDocument();

    const deleted = within(screen.getByText("Deleted Co").closest("tr") as HTMLTableRowElement);
    expect(deleted.getByRole("button", { name: "Reactivate" })).toBeInTheDocument();
    expect(deleted.queryByRole("button", { name: "Deactivate" })).not.toBeInTheDocument();
  });

  it("shows only the reactivate action for a deleted customer", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[{ ...customer, deleted_at: "2026-02-01T10:00:00+00:00" }]}
        total={1}
      />,
    );

    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Reactivate"]);
  });

  it("shows a single view action to the customer details only for customers that are not deleted", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[
          customer,
          { ...customer, id: "customer-2", nick: "Active Co", active: true },
          { ...customer, id: "customer-3", nick: "Deleted Co", deleted_at: "2026-02-01T10:00:00+00:00" },
        ]}
        total={3}
      />,
    );

    const viewLinks = screen.getAllByRole("link", { name: "View" });
    expect(viewLinks.map((link) => link.getAttribute("href"))).toEqual(["/customers/customer-1/edit", "/customers/customer-2/edit"]);
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("does not show the reactivate action for customers that are not deleted", () => {
    render(
      <CustomersTable
        resendAction={resendAction}
        deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={[customer, { ...customer, id: "customer-2", nick: "Active Co", active: true }]}
        total={2}
      />,
    );

    expect(screen.queryByRole("button", { name: "Reactivate" })).not.toBeInTheDocument();
  });
});

describe("CustomersTable avatar and status pill", () => {
  const base: components["schemas"]["CustomerListResource"] = {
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
    cvu_creation_failed: false,
  };

  function renderTable(customers: components["schemas"]["CustomerListResource"][]) {
    render(
      <CustomersTable
        resendAction={resendAction} deactivateAction={deactivateAction} reactivateAction={reactivateAction}
        customers={customers}
        total={customers.length}
      />,
    );
  }

  it("shows the customer's initials next to the name, hidden from screen readers", () => {
    renderTable([
      base,
      { ...base, id: "customer-2", type: "B", nick: "acme", first_name: null, last_name: null, email: "acme@example.com" },
    ]);

    expect(screen.getByText("AL")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("AC")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("cell", { name: "Ada Lovelace" })).toBeInTheDocument();
  });

  it("shows each status as a labeled pill", () => {
    renderTable([
      base,
      { ...base, id: "customer-2", email: "b@example.com", active: false },
      { ...base, id: "customer-3", email: "c@example.com", deleted_at: "2026-01-01T00:00:00Z" },
    ]);

    const rows = screen.getAllByRole("row").slice(1);
    expect(within(rows[0]).getByText("Active")).toBeVisible();
    expect(within(rows[1]).getByText("Pending")).toBeVisible();
    expect(within(rows[2]).getByText("Deactivated")).toBeVisible();
  });
});
