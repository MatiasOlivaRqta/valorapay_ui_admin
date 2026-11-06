import "server-only";

import type { components, paths } from "@/types/api";
import { apiPaginatedRequest } from "./apiClient";

type CustomersResponse =
  paths["/admin/customers"]["get"]["responses"][200]["content"]["application/json"];

export function listCustomers(
  token: string,
  page: number,
  filters: { search?: string; deleted?: string; transfer?: string } = {},
): Promise<Pick<CustomersResponse, "data" | "meta">> {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.search) params.set("search", filters.search);
  if (filters.deleted) params.set("deleted", filters.deleted);
  if (filters.transfer) params.set("transfer", filters.transfer);

  return apiPaginatedRequest<components["schemas"]["CustomerResource"]>(
    `/admin/customers?${params.toString()}`,
    { token },
  );
}
