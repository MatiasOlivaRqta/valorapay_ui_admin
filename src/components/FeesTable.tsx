import { FeeActionsMenu } from "./FeeActionsMenu";
import { StatusPill } from "./StatusPill";
import type { paths } from "@/types/api";
import type { DeactivateFeeState } from "./DeactivateFeeButton";
import type { ReactivateFeeState } from "./ReactivateFeeButton";

type FeeListItem = paths["/admin/fees"]["get"]["responses"][200]["content"]["application/json"]["data"][number];

type FeesTableProps = {
  fees: (Omit<FeeListItem, "cvu" | "level"> & Partial<Pick<FeeListItem, "cvu" | "level">>)[];
  filtered: boolean;
  showLevel?: boolean;
  deactivateAction?: (
    prevState: DeactivateFeeState,
    formData: FormData,
  ) => Promise<DeactivateFeeState>;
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

export function FeesTable({ fees, filtered, showLevel, reactivateAction, deactivateAction }: FeesTableProps) {
  return (
    <div className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
      {fees.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {filtered ? "No fees match these filters" : "No fees yet"}
        </p>
      ) : (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Fees</caption>
            <thead className="border-b border-border bg-muted">
              <tr>
                {showLevel && <th scope="col" className="px-6 py-4 font-medium">Level</th>}
                <th scope="col" className="px-6 py-4 font-medium">Customer &amp; Account</th>
                <th scope="col" className="px-6 py-4 font-medium">Transaction / Method</th>
                <th scope="col" className="px-6 py-4 font-medium">Fee breakdown</th>
                <th scope="col" className="px-6 py-4 font-medium">Status</th>
                {reactivateAction && <th scope="col" className="px-6 py-4 font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {fees.map((fee) => (
                <tr key={fee.id}>
                  {showLevel && <td className="px-6 py-4">{fee.level ? levelLabels[fee.level] : "—"}</td>}
                  <td className="px-6 py-4">
                    <p className="font-medium">{fee.customer_email ?? "— (Default global)"}</p>
                    <p className="mt-1 font-mono tabular-nums text-xs text-muted-foreground">{fee.cvu ? `Acc: ${fee.cvu}` : "Global default (all accounts)"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${fee.type === "DEP" ? "text-[#a5b4fc] bg-[#1e2147] border-[#33387a]" : "text-[#d8b4fe] bg-[#2a1a45] border-[#4a2f78]"}`}>{typeLabels[fee.type]}</span>
                      <span className="text-muted-foreground">·</span>
                      <span>{methodLabels[fee.method]}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span className="font-mono tabular-nums font-semibold text-foreground">{formatPercentage(fee.fee_percentage)}</span>
                      <span className="text-muted-foreground">+</span>
                      <span className="font-mono tabular-nums">{formatAmount(fee.fee_fix)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <StatusPill tone={fee.active ? "success" : "neutral"}>
                      {fee.active ? "Active" : "Inactive"}
                    </StatusPill>
                  </td>
                  {reactivateAction && <td className="px-6 py-4">
                    {(fee.active || fee.customer_id === null || fee.customer_active === true) && (
                      <FeeActionsMenu feeId={fee.id} title={`${typeLabels[fee.type]} · ${methodLabels[fee.method]}`} active={fee.active} reactivateAction={reactivateAction} deactivateAction={deactivateAction} />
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
