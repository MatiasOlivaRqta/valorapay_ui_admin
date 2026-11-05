import type { components } from "@/types/api";

type CustomersTableProps = {
  customers: components["schemas"]["CustomerResource"][];
  total: number;
  search?: string;
};

export function CustomersTable({ customers, total, search }: CustomersTableProps) {
  return (
    <div className="mt-8 overflow-hidden rounded-md border border-border bg-card">
      <p className="border-b border-border px-6 py-4 text-sm text-muted-foreground">
        {total} customers
      </p>
      {customers.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-muted-foreground">
          {search ? `No customers match "${search}".` : "No customers yet."}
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
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-6 py-4">
                    {customer.first_name} {customer.last_name}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{customer.email}</td>
                  <td className={`px-6 py-4 font-medium ${customer.active ? "text-accent" : "text-muted-foreground"}`}>
                    {customer.active ? "Active" : "Inactive"}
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
