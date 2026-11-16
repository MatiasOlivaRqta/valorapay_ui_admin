import Link from "next/link";
import type { components } from "@/types/api";
import { StatusPill } from "./StatusPill";
import { ChangeAliasButton, type ChangeAliasState } from "./ChangeAliasButton";
import { DeactivateCvuButton, type DeactivateCvuState } from "./DeactivateCvuButton";
import { ReactivateCvuButton, type ReactivateCvuState } from "./ReactivateCvuButton";
import { CloseCvuButton, type CloseCvuState } from "./CloseCvuButton";

type CvuRow = components["schemas"]["CvuListResource"];

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export function CvusTable({ cvus, customerId, action, deactivateAction, reactivateAction, closeAction, filtered, clearHref }: {
  cvus: CvuRow[];
  customerId: string;
  action: (prevState: ChangeAliasState, formData: FormData) => Promise<ChangeAliasState>;
  deactivateAction: (prevState: DeactivateCvuState, formData: FormData) => Promise<DeactivateCvuState>;
  reactivateAction: (prevState: ReactivateCvuState, formData: FormData) => Promise<ReactivateCvuState>;
  closeAction?: (prevState: CloseCvuState, formData: FormData) => Promise<CloseCvuState>;
  filtered?: boolean;
  clearHref?: string;
}) {
  if (cvus.length === 0) {
    return (
      <div className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {filtered ? "No CVUs match these filters." : "This customer has no CVUs yet"}
          {filtered && clearHref && (
            <Link href={clearHref} className="ml-2 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-primary">
              Clear filters
            </Link>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
      <div className="max-w-full overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">CVUs</caption>
          <thead className="border-b border-border bg-muted">
            <tr>
              <th scope="col" className="px-6 py-4 font-medium">CVU</th>
              <th scope="col" className="px-6 py-4 font-medium">Alias</th>
              <th scope="col" className="px-6 py-4 font-medium">Bank</th>
              <th scope="col" className="px-6 py-4 font-medium">Balance</th>
              <th scope="col" className="px-6 py-4 font-medium">Status</th>
              <th scope="col" className="px-6 py-4 font-medium">Requested</th>
              <th scope="col" className="px-6 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {cvus.map((cvu) => (
              <tr key={cvu.id}>
                <td className="px-6 py-4">{cvu.cvu}</td>
                <td className="px-6 py-4">{cvu.alias || "No alias"}</td>
                <td className="px-6 py-4">{cvu.provider === "A" ? "Bank A" : "Bank B"}</td>
                <td className="px-6 py-4">{currencyFormatter.format(cvu.balance / 100)}</td>
                <td className="px-6 py-4">
                  <StatusPill tone={!cvu.closed_at && cvu.active ? "success" : "neutral"}>
                    {cvu.closed_at ? "Closed" : cvu.active ? "Active" : "Inactive"}
                  </StatusPill>
                </td>
                <td className="px-6 py-4">
                  {cvu.created_at === null ? "—" : new Date(cvu.created_at).toLocaleDateString("es-AR")}
                </td>
                <td className="px-6 py-4">
                  {!cvu.closed_at && <div className="flex flex-nowrap items-center gap-1">
                    <ChangeAliasButton customerId={customerId} cvuId={cvu.id} currentAlias={cvu.alias} action={action} />
                    {cvu.active ? (
                      <DeactivateCvuButton customerId={customerId} cvuId={cvu.id} cvuNumber={cvu.cvu} action={deactivateAction} />
                    ) : (
                      <ReactivateCvuButton customerId={customerId} cvuId={cvu.id} cvuNumber={cvu.cvu} action={reactivateAction} />
                    )}
                    {closeAction && <CloseCvuButton customerId={customerId} cvuId={cvu.id} cvuNumber={cvu.cvu} action={closeAction} />}
                  </div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
