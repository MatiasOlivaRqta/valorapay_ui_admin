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
  return screen.getByText(text).closest("tr") as HTMLTableRowElement;
}

describe("FeesTable", () => {
  it("groups customer and account, type and method, and the fee breakdown in each row", () => {
    render(
      <FeesTable
        fees={[
          fee(),
          fee({ id: "fee-2", customer_id: "customer-1", customer_email: "ana@valorepay.test", customer_active: true, cvu_id: "cvu-1", cvu: "0000123400000000000011", type: "WDW", method: "qr", fee_percentage: 7, fee_fix: 123456, active: false }),
        ]}
        filtered={false}
        reactivateAction={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("columnheader").map((header) => header.textContent?.trim())).toEqual([
      "Customer & Account",
      "Transaction / Method",
      "Fee breakdown",
      "Status",
      "Actions",
    ]);

    const defaultRow = within(rowOf("— (Default global)"));
    expect(defaultRow.getByText("Global default (all accounts)")).toBeInTheDocument();
    expect(defaultRow.getByText("Deposit")).toBeInTheDocument();
    expect(defaultRow.getByText("CVU")).toBeInTheDocument();
    expect(defaultRow.getByText("1.50%")).toBeInTheDocument();
    expect(defaultRow.getByText("$10.00")).toBeInTheDocument();
    expect(defaultRow.getByText("Active")).toBeInTheDocument();

    const accountRow = within(rowOf("ana@valorepay.test"));
    expect(accountRow.getByText("Acc: 0000123400000000000011")).toBeInTheDocument();
    expect(accountRow.getByText("Withdrawal")).toBeInTheDocument();
    expect(accountRow.getByText("QR")).toBeInTheDocument();
    expect(accountRow.getByText("0.07%")).toBeInTheDocument();
    expect(accountRow.getByText("$1,234.56")).toBeInTheDocument();
    expect(accountRow.getByText("Inactive")).toBeInTheDocument();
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

  it("shows no actions button for an inactive fee that cannot be reactivated", () => {
    render(
      <FeesTable
        fees={[
          fee({ id: "fee-default-inactive", active: false }),
          fee({ id: "fee-active-customer", customer_id: "customer-ana", customer_email: "ana@valorepay.test", customer_active: true, active: false }),
          fee({ id: "fee-inactive-customer", customer_id: "customer-bruno", customer_email: "bruno@valorepay.test", customer_active: false, active: false }),
        ]}
        filtered={false}
        reactivateAction={vi.fn()}
      />,
    );

    expect(within(rowOf("— (Default global)")).getByRole("button", { name: "Fee actions" })).toBeInTheDocument();
    expect(within(rowOf("ana@valorepay.test")).getByRole("button", { name: "Fee actions" })).toBeInTheDocument();
    expect(within(rowOf("bruno@valorepay.test")).queryByRole("button", { name: "Fee actions" })).not.toBeInTheDocument();
  });

  it("sends the fee id when Reactivate is confirmed", async () => {
    const reactivateAction = vi.fn().mockResolvedValue({ result: "reactivated" });
    render(<FeesTable fees={[fee({ id: "fee-9", active: false })]} filtered={false} reactivateAction={reactivateAction} />);

    fireEvent.click(screen.getByRole("button", { name: "Fee actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Reactivate fee" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Reactivate fee now" }));

    await vi.waitFor(() => expect(reactivateAction).toHaveBeenCalledTimes(1));
    expect((reactivateAction.mock.calls[0][1] as FormData).get("id")).toBe("fee-9");
  });
});

describe("FeesTable level", () => {
  it("shows the level column and no actions without a reactivate action", () => {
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
    expect(screen.queryByRole("button", { name: "Fee actions" })).not.toBeInTheDocument();
  });
});
