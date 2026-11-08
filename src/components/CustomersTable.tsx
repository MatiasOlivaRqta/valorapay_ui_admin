import type { components } from "@/types/api";
import type { ComponentProps } from "react";
import type { CustomerForm } from "./CustomerForm";
import { EditCustomerButton } from "./EditCustomerButton";
import { DeactivateCustomerButton, type DeactivateCustomerState } from "./DeactivateCustomerButton";
import { ReactivateCustomerButton, type ReactivateCustomerState } from "./ReactivateCustomerButton";
import { ResendVerificationEmailButton, type ResendVerificationEmailState } from "./ResendVerificationEmailButton";

type CustomersTableProps = {
  customers: components["schemas"]["CustomerResource"][];
  total: number;
  editAction: ComponentProps<typeof CustomerForm>["action"];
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

function getCustomerStatus(customer: components["schemas"]["CustomerResource"]) {
  if (customer.deleted_at) return "Deleted";
  return customer.active ? "Active" : "Inactive";
}

function getCustomerName(customer: components["schemas"]["CustomerResource"]) {
  if (customer.type === "B") return customer.nick;
  return `${customer.first_name} ${customer.last_name}`;
}

function getEmptyMessage(search?: string, filtered?: boolean) {
  if (search) return `No customers match "${search}".`;
  if (filtered) return "No customers match these filters.";
  return "No customers yet.";
}

export function CustomersTable({ customers, total, search, filtered, resendAction, deactivateAction, reactivateAction, editAction }: CustomersTableProps) {
  return (
    <div className="mt-8 overflow-hidden rounded-md border border-border bg-card">
      <p className="border-b border-border px-6 py-4 text-sm text-muted-foreground">
        {total} customers
      </p>
      {customers.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {getEmptyMessage(search, filtered)}
        </p>
      ) : (
        <div className="overflow-x-auto">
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
                    {getCustomerName(customer)}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{customer.email}</td>
                  <td className={`px-6 py-4 font-medium ${customer.active && !customer.deleted_at ? "text-accent" : "text-muted-foreground"}`}>
                    {getCustomerStatus(customer)}
                  </td>
                  <td className="px-6 py-4">
                    {customer.transfer ? "Yes" : "No"}
                  </td>
                  <td className="px-6 py-4">
                    {!customer.deleted_at && (
                      <EditCustomerButton customer={customer} action={editAction} />
                    )}
                    {customer.deleted_at && (
                      <ReactivateCustomerButton customerId={customer.id} customerName={getCustomerName(customer) ?? ""} action={reactivateAction} />
                    )}
                    {!customer.active && !customer.deleted_at && (
                      <ResendVerificationEmailButton customerId={customer.id} action={resendAction} />
                    )}
                    {!customer.deleted_at && (
                      <DeactivateCustomerButton customerId={customer.id} customerName={getCustomerName(customer) ?? ""} action={deactivateAction} />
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
