import type { ComponentProps } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FeesTable } from "./FeesTable";

type FeeRow = ComponentProps<typeof FeesTable>["fees"][number];

function fee(overrides: Partial<FeeRow> = {}): FeeRow {
  return {
    id: "fee-1",
    customer_id: null,
    customer_email: null,
    customer_active: null,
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
    render(<FeesTable fees={[fee()]} filtered={false} reactivateAction={vi.fn()} />);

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
        reactivateAction={vi.fn()}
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
    render(<FeesTable fees={[fee({ fee_percentage: basisPoints, fee_fix: cents })]} filtered={false} reactivateAction={vi.fn()} />);

    expect(screen.getByText(percentage)).toBeInTheDocument();
    expect(screen.getByText(amount)).toBeInTheDocument();
  });

  it("shows the empty state when there are no fees", () => {
    render(<FeesTable fees={[]} filtered={false} reactivateAction={vi.fn()} />);

    expect(screen.getByText("No fees yet.")).toBeInTheDocument();
  });

  it("shows the filtered empty state when no fee matches", () => {
    render(<FeesTable fees={[]} filtered reactivateAction={vi.fn()} />);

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
        reactivateAction={vi.fn()}
      />,
    );

    expect(within(rowOf("ana@valorepay.test")).getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/fees/fee-active/edit");
    expect(within(rowOf("bruno@valorepay.test")).queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
  });

  it("offers Reactivate on inactive default fees and inactive fees of active customers only", () => {
    render(
      <FeesTable
        fees={[
          fee({ id: "fee-default-inactive", type: "WDW", active: false }),
          fee({ id: "fee-active-customer", customer_id: "customer-ana", customer_email: "ana@valorepay.test", customer_active: true, active: false }),
          fee({ id: "fee-inactive-customer", customer_id: "customer-bruno", customer_email: "bruno@valorepay.test", customer_active: false, active: false }),
          fee({ id: "fee-active", customer_id: "customer-carla", customer_email: "carla@valorepay.test", customer_active: true }),
        ]}
        filtered={false}
        reactivateAction={vi.fn()}
      />,
    );

    expect(within(rowOf("Default")).getByRole("button", { name: "Reactivate" })).toBeInTheDocument();
    expect(within(rowOf("ana@valorepay.test")).getByRole("button", { name: "Reactivate" })).toBeInTheDocument();
    expect(within(rowOf("bruno@valorepay.test")).queryByRole("button", { name: "Reactivate" })).not.toBeInTheDocument();
    expect(within(rowOf("carla@valorepay.test")).queryByRole("button", { name: "Reactivate" })).not.toBeInTheDocument();
  });

  it("sends the fee id when Reactivate is confirmed", async () => {
    const reactivateAction = vi.fn().mockResolvedValue({ result: "reactivated" });
    render(<FeesTable fees={[fee({ id: "fee-9", active: false })]} filtered={false} reactivateAction={reactivateAction} />);

    fireEvent.click(screen.getByRole("button", { name: "Reactivate" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Reactivate" }));

    await vi.waitFor(() => expect(reactivateAction).toHaveBeenCalledTimes(1));
    expect((reactivateAction.mock.calls[0][1] as FormData).get("id")).toBe("fee-9");
  });
});

describe("FeesTable status pill and edit icon", () => {
  it("shows Active and Inactive as pills with a hidden dot and Edit as an icon link to the edit page", () => {
    render(<FeesTable fees={[fee(), fee({ id: "fee-2", active: false, type: "WDW" })]} filtered={false} reactivateAction={vi.fn()} />);

    const active = screen.getByText("Active");
    const inactive = screen.getByText("Inactive");
    expect(active.closest("span")?.querySelector("[aria-hidden='true']")).not.toBeNull();
    expect(inactive.closest("span")?.querySelector("[aria-hidden='true']")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/fees/fee-1/edit");
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("title", "Edit");
  });
});

describe("FeesTable account", () => {
  it("shows the CVU number of an account fee in the Account column", () => {
    render(<FeesTable fees={[fee({ customer_id: "customer-1", customer_email: "ana@valorepay.test", customer_active: true, cvu_id: "cvu-1", cvu: "0000123400000000000011" })]} filtered={false} reactivateAction={vi.fn()} />);

    expect(screen.getByRole("columnheader", { name: "Account" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "0000123400000000000011" })).toBeInTheDocument();
  });

  it("shows the level column and hides reactivate without an action", () => {
    render(
      <FeesTable
        fees={[
          fee({ id: "fee-default", level: "default" }),
          fee({ id: "fee-customer", level: "customer", customer_id: "customer-1", customer_email: "ana@valorepay.test", customer_active: true, active: false }),
          fee({ id: "fee-account", level: "account", customer_id: "customer-1", customer_email: "ana@valorepay.test", customer_active: true, cvu_id: "cvu-1", cvu: "0000123400000000000011", method: "qr" }),
        ]}
        filtered={false}
        showLevel
      />,
    );

    expect(screen.getByRole("columnheader", { name: "Level" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Default" })).toBeInTheDocument();
    expect(screen.getAllByRole("cell", { name: "Customer" })).toHaveLength(1);
    expect(screen.getByRole("cell", { name: "Account" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /reactivate/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
  });
});
