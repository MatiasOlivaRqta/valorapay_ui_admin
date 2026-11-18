import { Notice } from "@/components/Notice";
import { redirect, unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { FeeFilters } from "@/components/FeeFilters";
import { FeesTable } from "@/components/FeesTable";
import { Pagination } from "@/components/Pagination";
import { ApiError } from "@/services/apiClient";
import { getCustomer } from "@/services/customers";
import { listCustomerCvus } from "@/services/cvus";
import { listCustomerFees } from "@/services/fees";

export type CustomerFeesListProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    page?: string | string[];
    type?: string | string[];
    method?: string | string[];
    active?: string | string[];
    cvu_id?: string | string[];
  }>;
};

export async function CustomerFeesList({ params, searchParams }: CustomerFeesListProps) {
  const result = await withAdminSession(async (token) => {
    const { id } = await params;
    const query = await searchParams;
    const type = query.type === "DEP" || query.type === "WDW" ? query.type : undefined;
    const method = query.method === "cvu" || query.method === "card" || query.method === "qr" ? query.method : undefined;
    const active = query.active === "true" || query.active === "false" ? query.active : undefined;
    const cvu_id = typeof query.cvu_id === "string" ? query.cvu_id.slice(0, 100) : undefined;
    const parsedPage = typeof query.page === "string" && /^\d+$/.test(query.page)
      ? Number(query.page)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const [fees, customer, cvus] = await Promise.all([
      listCustomerFees(token, id, page, { type, method, active, cvu_id }),
      getCustomer(token, id),
      listCustomerCvus(token, id, 1, { per_page: 100 }),
    ]);
    return { fees, customer, cvus, id, page, type, method, active, cvu_id };
  }).catch((error: unknown) => {
    unstable_rethrow(error);
    return error instanceof ApiError && error.code === "CUSTOMER_NOT_FOUND" ? "not-found" as const : null;
  });

  if (result === "not-found") {
    return <h2 className="mt-4 font-display text-3xl font-medium">Customer not found</h2>;
  }

  if (!result) {
    return <div className="mt-8"><Notice variant="error">The fees could not be loaded. Please try again.</Notice></div>;
  }

  const { fees, customer, cvus, id, page, type, method, active, cvu_id } = result;
  const customerName = customer.type === "B" ? customer.nick ?? "" : `${customer.first_name} ${customer.last_name}`;
  const pathname = `/customers/${id}/fees`;

  if (page > fees.meta.last_page && fees.meta.total > 0) {
    const query = new URLSearchParams();
    if (type) query.set("type", type);
    if (method) query.set("method", method);
    if (active) query.set("active", active);
    if (cvu_id) query.set("cvu_id", cvu_id);
    query.set("page", String(fees.meta.last_page));
    redirect(`${pathname}?${query.toString()}`);
  }

  return (
    <div className="min-w-0">
      <p className="mt-2 text-sm text-muted-foreground">{fees.meta.total} fees · {customerName}</p>
      <FeeFilters pathname={pathname} cvuOptions={cvus.data.map((c) => ({ value: c.id, label: c.cvu }))} />
      <FeesTable fees={fees.data} filtered={Boolean(type || method || active || cvu_id)} showLevel />
      <Pagination current_page={fees.meta.current_page} last_page={fees.meta.last_page} pathname={pathname} type={type} method={method} active={active} cvu_id={cvu_id} />
    </div>
  );
}
