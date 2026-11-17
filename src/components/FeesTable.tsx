import { IconButton } from "./IconButton";
import { StatusPill } from "./StatusPill";
import type { paths } from "@/types/api";
import { ReactivateFeeButton, type ReactivateFeeState } from "./ReactivateFeeButton";

type FeeListItem = paths["/admin/fees"]["get"]["responses"][200]["content"]["application/json"]["data"][number];

type FeesTableProps = {
  fees: (Omit<FeeListItem, "cvu" | "level"> & Partial<Pick<FeeListItem, "cvu" | "level">>)[];
  filtered: boolean;
  showLevel?: boolean;
  reactivateAction?: (
    prevState: ReactivateFeeState,
    formData: FormData,
  ) => Promise<ReactivateFeeState>;
};

const typeLabels = { DEP: "Deposit", WDW: "Withdrawal" };
const methodLabels = { cvu: "CVU", card: "Card", qr: "QR" };
const levelLabels = { default: "Default", customer: "Customer", account: "Account" };

function formatPercentage(basisPoints: number): string {
  return `${Math.trunc(basisPoints / 100)}.${String(basisPoints % 100).padStart(2, "0")}%`;
}

function formatAmount(cents: number): string {
  const whole = String(Math.trunc(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${whole}.${String(cents % 100).padStart(2, "0")}`;
}

export function FeesTable({ fees, filtered, showLevel, reactivateAction }: FeesTableProps) {
  return (
    <div className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
      {fees.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {filtered ? "No fees match these filters." : "No fees yet."}
        </p>
      ) : (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Fees</caption>
            <thead className="border-b border-border bg-muted">
              <tr>
                {showLevel && <th scope="col" className="px-6 py-4 font-medium">Level</th>}
                <th scope="col" className="px-6 py-4 font-medium">Customer</th>
                <th scope="col" className="px-6 py-4 font-medium">Account</th>
                <th scope="col" className="px-6 py-4 font-medium">Type</th>
                <th scope="col" className="px-6 py-4 font-medium">Method</th>
                <th scope="col" className="px-6 py-4 font-medium">Percentage</th>
                <th scope="col" className="px-6 py-4 font-medium">Fixed amount</th>
                <th scope="col" className="px-6 py-4 font-medium">Status</th>
                {reactivateAction && <th scope="col" className="px-6 py-4 font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {fees.map((fee) => (
                <tr key={fee.id}>
                  {showLevel && <td className="px-6 py-4">{fee.level ? levelLabels[fee.level] : "—"}</td>}
                  <td className="px-6 py-4">{fee.customer_email ?? (showLevel ? "—" : "Default")}</td>
                  <td className="px-6 py-4">{fee.cvu ?? "—"}</td>
                  <td className="px-6 py-4">{typeLabels[fee.type]}</td>
                  <td className="px-6 py-4">{methodLabels[fee.method]}</td>
                  <td className="px-6 py-4">{formatPercentage(fee.fee_percentage)}</td>
                  <td className="px-6 py-4">{formatAmount(fee.fee_fix)}</td>
                  <td className="px-6 py-4">
                    <StatusPill tone={fee.active ? "success" : "neutral"}>
                      {fee.active ? "Active" : "Inactive"}
                    </StatusPill>
                  </td>
                  {reactivateAction && <td className="px-6 py-4">
                    {!fee.active && (fee.customer_id === null || fee.customer_active === true) && (
                      <ReactivateFeeButton feeId={fee.id} action={reactivateAction} />
                    )}
                    {fee.active && (
                      <IconButton
                        label="Edit"
                        href={`/fees/${fee.id}/edit`}
                        icon={
                          <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m16 3 5 5-12 12-6 1 1-6L16 3Z" />
                            <path d="m14 5 5 5" />
                          </svg>
                        }
                      />
                    )}
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
