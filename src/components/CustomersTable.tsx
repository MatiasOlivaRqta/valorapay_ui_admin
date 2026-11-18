import type { components } from "@/types/api";
import { StatusPill } from "./StatusPill";
import { IconButton } from "./IconButton";
import { DeactivateCustomerButton, type DeactivateCustomerState } from "./DeactivateCustomerButton";
import { ReactivateCustomerButton, type ReactivateCustomerState } from "./ReactivateCustomerButton";
import { ResendVerificationEmailButton, type ResendVerificationEmailState } from "./ResendVerificationEmailButton";

type CustomersTableProps = {
  customers: components["schemas"]["CustomerListResource"][];
  total: number;
  reactivateAction: (
    prevState: ReactivateCustomerState,
    formData: FormData,
  ) => Promise<ReactivateCustomerState>;
  deactivateAction: (
    prevState: DeactivateCustomerState,
    formData: FormData,
  ) => Promise<DeactivateCustomerState>;
  resendAction: (
    prevState: ResendVerificationEmailState,
    formData: FormData,
  ) => Promise<ResendVerificationEmailState>;
  search?: string;
  filtered?: boolean;
};

function getCustomerStatus(customer: components["schemas"]["CustomerListResource"]) {
  if (customer.deleted_at) return "Deactivated";
  return customer.active ? "Active" : "Pending";
}

function getCustomerName(customer: components["schemas"]["CustomerListResource"]) {
  if (customer.type === "B") return customer.nick;
  return `${customer.first_name} ${customer.last_name}`;
}

function getEmptyMessage(search?: string, filtered?: boolean) {
  if (search) return `No customers match "${search}".`;
  if (filtered) return "No customers match these filters.";
  return "No customers yet.";
}

export function CustomersTable({ customers, total, search, filtered, resendAction, deactivateAction, reactivateAction }: CustomersTableProps) {
  return (
    <div className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
      <p className="border-b border-border px-6 py-4 text-sm text-muted-foreground">
        {total} customers
      </p>
      {customers.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {getEmptyMessage(search, filtered)}
        </p>
      ) : (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Customers</caption>
            <thead className="border-b border-border bg-muted">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium">Name</th>
                <th scope="col" className="px-6 py-4 font-medium">Email</th>
                <th scope="col" className="px-6 py-4 font-medium">Status</th>
                <th scope="col" className="px-6 py-4 font-medium">Transfers</th>
                <th scope="col" className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 whitespace-nowrap">
                      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                        {customer.type === "B"
                          ? customer.nick?.slice(0, 2).toUpperCase()
                          : `${customer.first_name?.charAt(0) ?? ""}${customer.last_name?.charAt(0) ?? ""}`.toUpperCase()}
                      </span>
                      {getCustomerName(customer)}
                      {customer.cvu_creation_failed && (
                        <StatusPill tone="destructive">CVU missing</StatusPill>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{customer.email}</td>
                  <td className="px-6 py-4">
                    <StatusPill tone={customer.deleted_at ? "destructive" : customer.active ? "success" : "neutral"}>
                      {getCustomerStatus(customer)}
                    </StatusPill>
                  </td>
                  <td className="px-6 py-4">
                    {customer.transfer ? "Yes" : "No"}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-nowrap items-center gap-1">
                      {!customer.deleted_at && (
                        <IconButton label="View" href={`/customers/${customer.id}/edit`} icon={
                          <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        } />
                      )}
                      {customer.deleted_at && (
                        <ReactivateCustomerButton customerId={customer.id} customerName={getCustomerName(customer) ?? ""} action={reactivateAction} />
                      )}
                      {!customer.active && !customer.deleted_at && (
                        <ResendVerificationEmailButton customerId={customer.id} action={resendAction} />
                      )}
                      {customer.active && !customer.deleted_at && (
                        <DeactivateCustomerButton customerId={customer.id} customerName={getCustomerName(customer) ?? ""} action={deactivateAction} />
                      )}
                    </div>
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
