import { redirect } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { FeesTable } from "@/components/FeesTable";
import { Pagination } from "@/components/Pagination";
import { listFees } from "@/services/fees";
import { deactivateFeeAction, reactivateFeeAction } from "./actions";

export type FeesListProps = {
  searchParams: Promise<{
    page?: string | string[];
    customer_id?: string | string[];
    customer_email?: string | string[];
    type?: string | string[];
    method?: string | string[];
    active?: string | string[];
  }>;
};

export async function FeesList({ searchParams }: FeesListProps) {
  const { fees, page, customer_id, customer_email, type, method, active } = await withAdminSession(async (token) => {
    const params = await searchParams;
    const customer_id = typeof params.customer_id === "string" ? params.customer_id : undefined;
    const customer_email = typeof params.customer_email === "string" ? params.customer_email : undefined;
    const type = typeof params.type === "string" ? params.type : undefined;
    const method = typeof params.method === "string" ? params.method : undefined;
    const active = typeof params.active === "string" ? params.active : undefined;
    const parsedPage = typeof params.page === "string" && /^\d+$/.test(params.page)
      ? Number(params.page)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const fees = await listFees(token, page, { customer_id, type, method, active });
    return { fees, page, customer_id, customer_email, type, method, active };
  });

  if (page > fees.meta.last_page && fees.meta.total > 0) {
    const params = new URLSearchParams();
    if (customer_id) params.set("customer_id", customer_id);
    if (customer_email) params.set("customer_email", customer_email);
    if (type) params.set("type", type);
    if (method) params.set("method", method);
    if (active) params.set("active", active);
    params.set("page", String(fees.meta.last_page));
    redirect(`/fees?${params.toString()}`);
  }

  return (
    <div className="min-w-0">
      <FeesTable fees={fees.data} filtered={Boolean(customer_id || type || method || active)} reactivateAction={reactivateFeeAction} deactivateAction={deactivateFeeAction} />
      <Pagination current_page={fees.meta.current_page} last_page={fees.meta.last_page} pathname="/fees" customer_id={customer_id} customer_email={customer_email} type={type} method={method} active={active} />
    </div>
  );
}
