import { redirect } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { CustomersTable } from "@/components/CustomersTable";
import { Pagination } from "@/components/Pagination";
import { listCustomers } from "@/services/customers";
import { deactivateCustomerAction, reactivateCustomerAction, resendVerificationEmailAction } from "./actions";

type CustomersListProps = {
  searchParams: Promise<{
    page?: string | string[];
    search?: string | string[];
    transfer?: string | string[];
    status?: string | string[];
  }>;
};

export async function CustomersList({ searchParams }: CustomersListProps) {
  const { customers, page, search, transfer, status } = await withAdminSession(async (token) => {
    const { page: pageParam, search: searchParam, transfer: transferParam, status: statusParam } = await searchParams;
    const search = typeof searchParam === "string" ? searchParam.slice(0, 100) : undefined;
    const transfer = transferParam === "true" || transferParam === "false" ? transferParam : undefined;
    const status = statusParam === "active" || statusParam === "pending" || statusParam === "deactivated" ? statusParam : undefined;
    const parsedPage = typeof pageParam === "string" && /^\d+$/.test(pageParam)
      ? Number(pageParam)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const customers = await listCustomers(token, page, { search, transfer, status });
    return { customers, page, search, transfer, status };
  });

  if (page > customers.meta.last_page && customers.meta.total > 0) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (transfer) params.set("transfer", transfer);
    if (status) params.set("status", status);
    params.set("page", String(customers.meta.last_page));
    redirect(`/customers?${params.toString()}`);
  }

  return (
    <>
      <CustomersTable customers={customers.data} total={customers.meta.total} search={search} filtered={Boolean(transfer || status)} resendAction={resendVerificationEmailAction} deactivateAction={deactivateCustomerAction} reactivateAction={reactivateCustomerAction} />
      <Pagination current_page={customers.meta.current_page} last_page={customers.meta.last_page} search={search} transfer={transfer} status={status} />
    </>
  );
}
