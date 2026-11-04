import { redirect } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import { CustomersTable } from "@/components/CustomersTable";
import { Pagination } from "@/components/Pagination";
import { listCustomers } from "@/services/customers";

type CustomersListProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function CustomersList({ searchParams }: CustomersListProps) {
  const { customers, page } = await withAdminSession(async (token) => {
    const { page: pageParam } = await searchParams;
    const parsedPage = typeof pageParam === "string" && /^\d+$/.test(pageParam)
      ? Number(pageParam)
      : 1;
    const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const customers = await listCustomers(token, page);
    return { customers, page };
  });

  if (page > customers.meta.last_page && customers.meta.total > 0) {
    redirect(`/customers?page=${customers.meta.last_page}`);
  }

  return (
    <>
      <CustomersTable customers={customers.data} total={customers.meta.total} />
      <Pagination current_page={customers.meta.current_page} last_page={customers.meta.last_page} />
    </>
  );
}
