import Link from "next/link";
import type { paths } from "@/types/api";
import { ReactivateFeeButton, type ReactivateFeeState } from "./ReactivateFeeButton";

type FeesTableProps = {
  fees: paths["/admin/fees"]["get"]["responses"][200]["content"]["application/json"]["data"];
  filtered: boolean;
  reactivateAction: (
    prevState: ReactivateFeeState,
    formData: FormData,
  ) => Promise<ReactivateFeeState>;
};

const typeLabels = { DEP: "Deposit", WDW: "Withdrawal" };
const methodLabels = { cvu: "CVU", card: "Card", qr: "QR" };

function formatPercentage(basisPoints: number): string {
  return `${Math.trunc(basisPoints / 100)}.${String(basisPoints % 100).padStart(2, "0")}%`;
}

function formatAmount(cents: number): string {
  const whole = String(Math.trunc(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${whole}.${String(cents % 100).padStart(2, "0")}`;
}

export function FeesTable({ fees, filtered, reactivateAction }: FeesTableProps) {
  return (
    <div className="mt-8 overflow-hidden rounded-md border border-border bg-card">
      {fees.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {filtered ? "No fees match these filters." : "No fees yet."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Fees</caption>
            <thead className="border-b border-border bg-muted">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium">Customer</th>
                <th scope="col" className="px-6 py-4 font-medium">Type</th>
                <th scope="col" className="px-6 py-4 font-medium">Method</th>
                <th scope="col" className="px-6 py-4 font-medium">Percentage</th>
                <th scope="col" className="px-6 py-4 font-medium">Fixed amount</th>
                <th scope="col" className="px-6 py-4 font-medium">Status</th>
                <th scope="col" className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {fees.map((fee) => (
                <tr key={fee.id}>
                  <td className="px-6 py-4">{fee.customer_email ?? "Default"}</td>
                  <td className="px-6 py-4">{typeLabels[fee.type]}</td>
                  <td className="px-6 py-4">{methodLabels[fee.method]}</td>
                  <td className="px-6 py-4">{formatPercentage(fee.fee_percentage)}</td>
                  <td className="px-6 py-4">{formatAmount(fee.fee_fix)}</td>
                  <td className={`px-6 py-4 font-medium ${fee.active ? "text-accent" : "text-muted-foreground"}`}>
                    {fee.active ? "Active" : "Inactive"}
                  </td>
                  <td className="px-6 py-4">
                    {!fee.active && (fee.customer_id === null || fee.customer_active === true) && (
                      <ReactivateFeeButton feeId={fee.id} action={reactivateAction} />
                    )}
                    {fee.active && (
                      <Link
                        href={`/fees/${fee.id}/edit`}
                        className="inline-flex min-h-11 items-center rounded-md font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        Edit
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
