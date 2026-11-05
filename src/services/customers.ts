import "server-only";

import type { components, paths } from "@/types/api";
import { apiPaginatedRequest } from "./apiClient";

type CustomersResponse =
  paths["/admin/customers"]["get"]["responses"][200]["content"]["application/json"];

export function listCustomers(
  token: string,
  page: number,
  search?: string,
): Promise<Pick<CustomersResponse, "data" | "meta">> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set("search", search);

  return apiPaginatedRequest<components["schemas"]["CustomerResource"]>(
    `/admin/customers?${params.toString()}`,
    { token },
  );
}
