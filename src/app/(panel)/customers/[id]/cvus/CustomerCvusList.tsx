import { Notice } from "@/components/Notice";
import { redirect, unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { CvusTable } from "@/components/CvusTable";
import { CvuFilters } from "@/components/CvuFilters";
import { NewCvuButton } from "@/components/NewCvuButton";
import { Pagination } from "@/components/Pagination";
import { PendingCvuNotice } from "@/components/PendingCvuNotice";
import { ApiError } from "@/services/apiClient";
import { listCustomerCvus } from "@/services/cvus";
import { getCustomer } from "@/services/customers";
import { changeCvuAliasAction, closeCvuAction, deactivateCvuAction, openCvuAction, reactivateCvuAction } from "./actions";

export type CustomerCvusListProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    page?: string | string[];
    search?: string | string[];
    active?: string | string[];
  }>;
};

export async function CustomerCvusList({ params, searchParams }: CustomerCvusListProps) {
  const result = await withAdminSession(async (token) => {
    const { id } = await params;
    const query = await searchParams;
    const search = typeof query.search === "string" ? query.search.slice(0, 100) : undefined;
    const active = query.active === "true" || query.active === "false" ? query.active : undefined;
    const parsedPage = typeof query.page === "string" && /^\d+$/.test(query.page)
      ? Number(query.page)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const [cvus, customer] = await Promise.all([
      listCustomerCvus(token, id, page, { search, active }),
      getCustomer(token, id),
    ]);
    return { cvus, customer, id, page, search, active };
  }).catch((error: unknown) => {
    unstable_rethrow(error);
    return error instanceof ApiError && error.code === "CUSTOMER_NOT_FOUND" ? "not-found" as const : null;
  });

  if (result === "not-found") {
    return <h2 className="mt-4 font-display text-3xl font-medium">Customer not found</h2>;
  }

  if (!result) {
    return <div className="mt-8"><Notice variant="error">The CVUs could not be loaded. Please try again.</Notice></div>;
  }

  const { cvus, customer, id, page, search, active } = result;
  const customerName = customer.type === "B" ? customer.nick ?? "" : `${customer.first_name} ${customer.last_name}`;
  const pathname = `/customers/${id}/cvus`;

  if (page > cvus.meta.last_page && cvus.meta.total > 0) {
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (active) query.set("active", active);
    query.set("page", String(cvus.meta.last_page));
    redirect(`${pathname}?${query.toString()}`);
  }

  return (
    <div className="min-w-0">
      <p className="mt-2 text-sm text-muted-foreground">{cvus.meta.total} CVUs · {customerName}</p>
      <PendingCvuNotice pendingCvu={cvus.meta.pending_cvu} />
      <CvuFilters customerId={id}>
        <NewCvuButton customerId={id} customerName={customerName} active={customer.active && !customer.deleted_at} action={openCvuAction} />
      </CvuFilters>
      <CvusTable cvus={cvus.data} customerId={id} action={changeCvuAliasAction} deactivateAction={deactivateCvuAction} reactivateAction={reactivateCvuAction} closeAction={closeCvuAction} filtered={Boolean(search || active)} clearHref={pathname} />
      <Pagination current_page={cvus.meta.current_page} last_page={cvus.meta.last_page} pathname={pathname} search={search} active={active} />
    </div>
  );
}
