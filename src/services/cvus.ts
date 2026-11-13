import "server-only";

import type { paths } from "@/types/api";
import { apiPaginatedRequest } from "./apiClient";

type CustomerCvusResponse = paths["/admin/customers/{customer}/cvus"]["get"]["responses"][200]["content"]["application/json"];

export function listCustomerCvus(
  token: string,
  customerId: string,
  page: number,
): Promise<Pick<CustomerCvusResponse, "data" | "meta">> {
  const params = new URLSearchParams({ page: String(page) });

  return apiPaginatedRequest<CustomerCvusResponse["data"][number]>(
    `/admin/customers/${encodeURIComponent(customerId)}/cvus?${params.toString()}`,
    { token },
  );
}
