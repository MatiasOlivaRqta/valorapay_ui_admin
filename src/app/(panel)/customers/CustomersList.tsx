import { redirect } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { CustomersTable } from "@/components/CustomersTable";
import { Pagination } from "@/components/Pagination";
import { listCustomers } from "@/services/customers";
import { deactivateCustomerAction, reactivateCustomerAction, resendVerificationEmailAction, updateCustomerAction } from "./actions";

type CustomersListProps = {
  searchParams: Promise<{
    page?: string | string[];
    search?: string | string[];
    deleted?: string | string[];
    transfer?: string | string[];
    active?: string | string[];
  }>;
};

export async function CustomersList({ searchParams }: CustomersListProps) {
  const { customers, page, search, deleted, transfer, active } = await withAdminSession(async (token) => {
    const { page: pageParam, search: searchParam, deleted: deletedParam, transfer: transferParam, active: activeParam } = await searchParams;
    const search = typeof searchParam === "string" ? searchParam.slice(0, 100) : undefined;
    const deleted = deletedParam === "only" || deletedParam === "with" ? deletedParam : undefined;
    const transfer = transferParam === "true" || transferParam === "false" ? transferParam : undefined;
    const active = activeParam === "true" || activeParam === "false" ? activeParam : undefined;
    const parsedPage = typeof pageParam === "string" && /^\d+$/.test(pageParam)
      ? Number(pageParam)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const customers = await listCustomers(token, page, { search, deleted, transfer, active });
    return { customers, page, search, deleted, transfer, active };
  });

  if (page > customers.meta.last_page && customers.meta.total > 0) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (deleted) params.set("deleted", deleted);
    if (transfer) params.set("transfer", transfer);
    if (active) params.set("active", active);
    params.set("page", String(customers.meta.last_page));
    redirect(`/customers?${params.toString()}`);
  }

  return (
    <>
      <CustomersTable customers={customers.data} total={customers.meta.total} search={search} filtered={Boolean(deleted || transfer || active)} resendAction={resendVerificationEmailAction} deactivateAction={deactivateCustomerAction} reactivateAction={reactivateCustomerAction} editAction={updateCustomerAction} />
      <Pagination current_page={customers.meta.current_page} last_page={customers.meta.last_page} search={search} deleted={deleted} transfer={transfer} active={active} />
    </>
  );
}
