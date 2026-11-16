import type { ComponentProps } from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CvusTable } from "./CvusTable";

type CvuRow = ComponentProps<typeof CvusTable>["cvus"][number];

function cvu(overrides: Partial<CvuRow> = {}): CvuRow {
  return {
    id: "cvu-1",
    cvu: "0000123400000000000011",
    alias: "rio.mesa.nube",
    provider: "A",
    balance: 150,
    active: true,
    created_at: "2026-11-02T15:00:00+00:00",
    closed_at: null,
    ...overrides,
  };
}

function rowOf(text: string) {
  return screen.getByRole("cell", { name: text }).closest("tr") as HTMLTableRowElement;
}

describe("CvusTable", () => {
  it('renders each CVU with alias or "No alias", bank, balance in ARS, status and requested date', () => {
    render(
      <CvusTable
        customerId="customer-1"
        action={async () => ({})} deactivateAction={async () => ({})} reactivateAction={async () => ({})}
        cvus={[
          cvu(),
          cvu({ id: "cvu-2", cvu: "0000123400000000000022", alias: null, provider: "B", balance: 0, active: false }),
        ]}
      />,
    );

    const first = within(rowOf("0000123400000000000011"));
    expect(first.getByText("rio.mesa.nube")).toBeInTheDocument();
    expect(first.getByText("Bank A")).toBeInTheDocument();
    expect(first.getByText(/^\$\s?1,50$/)).toBeInTheDocument();
    expect(first.getByText("Active")).toBeInTheDocument();
    expect(first.getByText("2/11/2026")).toBeInTheDocument();

    const second = within(rowOf("0000123400000000000022"));
    expect(second.getByText("No alias")).toBeInTheDocument();
    expect(second.getByText("Bank B")).toBeInTheDocument();
    expect(second.getByText(/^\$\s?0,00$/)).toBeInTheDocument();
    expect(second.getByText("Inactive")).toBeInTheDocument();
  });
});

describe("CvusTable empty state", () => {
  it("shows the empty state when the customer has no CVUs", () => {
    render(<CvusTable cvus={[]} customerId="customer-1" action={async () => ({})} deactivateAction={async () => ({})} reactivateAction={async () => ({})} />);

    expect(screen.getByText("This customer has no CVUs yet")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});

describe("CvusTable with filters", () => {
  it('shows "No CVUs match these filters." with a Clear filters link when filtered', () => {
    render(<CvusTable cvus={[]} customerId="customer-1" action={async () => ({})} deactivateAction={async () => ({})} reactivateAction={async () => ({})} filtered clearHref="/customers/customer-1/cvus" />);

    expect(screen.getByText("No CVUs match these filters.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute("href", "/customers/customer-1/cvus");
    expect(screen.queryByText("This customer has no CVUs yet")).not.toBeInTheDocument();
  });
});

describe("CvusTable status actions", () => {
  it("shows deactivate for active CVUs and reactivate for inactive ones", () => {
    render(
      <CvusTable
        customerId="customer-1"
        action={async () => ({})}
        deactivateAction={async () => ({})}
        reactivateAction={async () => ({})}
        closeAction={async () => ({})}
        cvus={[cvu(), cvu({ id: "cvu-2", cvu: "0000123400000000000022", active: false })]}
      />,
    );

    const active = within(rowOf("0000123400000000000011"));
    expect(active.getByRole("button", { name: "Deactivate CVU" })).toBeInTheDocument();
    expect(active.queryByRole("button", { name: "Reactivate CVU" })).not.toBeInTheDocument();
    expect(active.getByRole("button", { name: "Change alias" })).toBeInTheDocument();

    const inactive = within(rowOf("0000123400000000000022"));
    expect(inactive.getByRole("button", { name: "Reactivate CVU" })).toBeInTheDocument();
    expect(inactive.queryByRole("button", { name: "Deactivate CVU" })).not.toBeInTheDocument();
    expect(inactive.getByRole("button", { name: "Change alias" })).toBeInTheDocument();
  });
});

describe("CvusTable closed CVUs", () => {
  it('shows "Closed" without actions for a closed CVU and "Close CVU" for open ones', () => {
    render(
      <CvusTable
        customerId="customer-1"
        action={async () => ({})}
        deactivateAction={async () => ({})}
        reactivateAction={async () => ({})}
        closeAction={async () => ({})}
        cvus={[
          cvu(),
          cvu({ id: "cvu-2", cvu: "0000123400000000000022", active: false, closed_at: "2026-11-16T10:00:00+00:00" }),
        ]}
      />,
    );

    const open = within(rowOf("0000123400000000000011"));
    expect(open.getByRole("button", { name: "Close CVU" })).toBeInTheDocument();

    const closed = within(rowOf("0000123400000000000022"));
    expect(closed.getByText("Closed")).toBeInTheDocument();
    expect(closed.queryByRole("button")).not.toBeInTheDocument();
  });
});
