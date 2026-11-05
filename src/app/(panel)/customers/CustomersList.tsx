import { redirect } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { CustomersTable } from "@/components/CustomersTable";
import { Pagination } from "@/components/Pagination";
import { listCustomers } from "@/services/customers";

type CustomersListProps = {
  searchParams: Promise<{ page?: string | string[]; search?: string | string[] }>;
};

export async function CustomersList({ searchParams }: CustomersListProps) {
  const { customers, page, search } = await withAdminSession(async (token) => {
    const { page: pageParam, search: searchParam } = await searchParams;
    const search = typeof searchParam === "string" ? searchParam.slice(0, 100) : undefined;
    const parsedPage = typeof pageParam === "string" && /^\d+$/.test(pageParam)
      ? Number(pageParam)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const customers = await listCustomers(token, page, search);
    return { customers, page, search };
  });

  if (page > customers.meta.last_page && customers.meta.total > 0) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("page", String(customers.meta.last_page));
    redirect(`/customers?${params.toString()}`);
  }

  return (
    <>
      <CustomersTable customers={customers.data} total={customers.meta.total} search={search} />
      <Pagination current_page={customers.meta.current_page} last_page={customers.meta.last_page} search={search} />
    </>
  );
}
