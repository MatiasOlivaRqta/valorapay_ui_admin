import "server-only";

import type { components, paths } from "@/types/api";
import { apiPaginatedRequest } from "./apiClient";

type CustomersResponse =
  paths["/admin/customers"]["get"]["responses"][200]["content"]["application/json"];

export function listCustomers(
  token: string,
  page: number,
): Promise<Pick<CustomersResponse, "data" | "meta">> {
  return apiPaginatedRequest<components["schemas"]["CustomerResource"]>(
    `/admin/customers?page=${page}`,
    { token },
  );
}
