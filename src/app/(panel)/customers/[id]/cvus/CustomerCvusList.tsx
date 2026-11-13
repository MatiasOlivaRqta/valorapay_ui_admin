import { redirect, unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { CvusTable } from "@/components/CvusTable";
import { NewCvuButton } from "@/components/NewCvuButton";
import { Pagination } from "@/components/Pagination";
import { ApiError } from "@/services/apiClient";
import { listCustomerCvus } from "@/services/cvus";
import { getCustomer } from "@/services/customers";
import { openCvuAction } from "./actions";

export type CustomerCvusListProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function CustomerCvusList({ params, searchParams }: CustomerCvusListProps) {
  const result = await withAdminSession(async (token) => {
    const { id } = await params;
    const query = await searchParams;
    const parsedPage = typeof query.page === "string" && /^\d+$/.test(query.page)
      ? Number(query.page)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const [cvus, customer] = await Promise.all([
      listCustomerCvus(token, id, page),
      getCustomer(token, id),
    ]);
    return { cvus, customer, id, page };
  }).catch((error: unknown) => {
    unstable_rethrow(error);
    return error instanceof ApiError && error.code === "CUSTOMER_NOT_FOUND" ? "not-found" as const : null;
  });

  if (result === "not-found") {
    return <h2 className="mt-4 font-display text-3xl font-semibold">Customer not found</h2>;
  }

  if (!result) {
    return <p role="alert" className="mt-8 rounded-3xl border border-border bg-card px-4 py-3 text-sm">The CVUs could not be loaded. Please try again.</p>;
  }

  const { cvus, customer, id, page } = result;
  const customerName = customer.type === "B" ? customer.nick ?? "" : `${customer.first_name} ${customer.last_name}`;
  const pathname = `/customers/${id}/cvus`;

  if (page > cvus.meta.last_page && cvus.meta.total > 0) {
    redirect(`${pathname}?page=${cvus.meta.last_page}`);
  }

  return (
    <div className="min-w-0">
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-muted-foreground">{cvus.meta.total} CVUs · {customerName}</p>
        <NewCvuButton customerId={id} customerName={customerName} active={customer.active && !customer.deleted_at} action={openCvuAction} />
      </div>
      <CvusTable cvus={cvus.data} />
      <Pagination current_page={cvus.meta.current_page} last_page={cvus.meta.last_page} pathname={pathname} />
    </div>
  );
}
