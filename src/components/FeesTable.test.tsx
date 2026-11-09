import type { ComponentProps } from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeesTable } from "./FeesTable";

type FeeRow = ComponentProps<typeof FeesTable>["fees"][number];

function fee(overrides: Partial<FeeRow> = {}): FeeRow {
  return {
    id: "fee-1",
    customer_id: null,
    customer_email: null,
    cvu_id: null,
    type: "DEP",
    method: "cvu",
    fee_percentage: 150,
    fee_fix: 1000,
    active: true,
    requested_by: "admin-1",
    ...overrides,
  };
}

function rowOf(text: string) {
  return screen.getByRole("cell", { name: text }).closest("tr") as HTMLTableRowElement;
}

describe("FeesTable", () => {
  it("shows Default for a fee without customer, with its type, method, percentage, fixed amount and state", () => {
    render(<FeesTable fees={[fee()]} filtered={false} />);

    const row = within(rowOf("Default"));
    expect(row.getByText("Deposit")).toBeInTheDocument();
    expect(row.getByText("CVU")).toBeInTheDocument();
    expect(row.getByText("1.50%")).toBeInTheDocument();
    expect(row.getByText("$10.00")).toBeInTheDocument();
    expect(row.getByText("Active")).toBeInTheDocument();
  });

  it("shows the customer email for a customer fee", () => {
    render(
      <FeesTable
        fees={[fee({ id: "fee-2", customer_id: "customer-1", customer_email: "ana@valorepay.test", type: "WDW", method: "qr", fee_percentage: 7, fee_fix: 123456, active: false })]}
        filtered={false}
      />,
    );

    const row = within(rowOf("ana@valorepay.test"));
    expect(row.getByText("Withdrawal")).toBeInTheDocument();
    expect(row.getByText("QR")).toBeInTheDocument();
    expect(row.getByText("0.07%")).toBeInTheDocument();
    expect(row.getByText("$1,234.56")).toBeInTheDocument();
    expect(row.getByText("Inactive")).toBeInTheDocument();
  });

  it.each([
    [0, 0, "0.00%", "$0.00"],
    [10000, 1, "100.00%", "$0.01"],
  ])("formats %i basis points and %i cents", (basisPoints, cents, percentage, amount) => {
    render(<FeesTable fees={[fee({ fee_percentage: basisPoints, fee_fix: cents })]} filtered={false} />);

    expect(screen.getByText(percentage)).toBeInTheDocument();
    expect(screen.getByText(amount)).toBeInTheDocument();
  });

  it("shows the empty state when there are no fees", () => {
    render(<FeesTable fees={[]} filtered={false} />);

    expect(screen.getByText("No fees yet.")).toBeInTheDocument();
  });

  it("shows the filtered empty state when no fee matches", () => {
    render(<FeesTable fees={[]} filtered />);

    expect(screen.getByText("No fees match these filters.")).toBeInTheDocument();
  });

  it("links each active fee to its edit page and offers no edit for inactive fees", () => {
    render(
      <FeesTable
        fees={[
          fee({ id: "fee-active", customer_email: "ana@valorepay.test" }),
          fee({ id: "fee-inactive", customer_email: "bruno@valorepay.test", active: false }),
        ]}
        filtered={false}
      />,
    );

    expect(within(rowOf("ana@valorepay.test")).getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/fees/fee-active/edit");
    expect(within(rowOf("bruno@valorepay.test")).queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
  });
});
