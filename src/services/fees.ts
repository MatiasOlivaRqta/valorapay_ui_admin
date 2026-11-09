import "server-only";

import type { paths } from "@/types/api";
import { apiPaginatedRequest, apiRequest } from "./apiClient";

type FeesResponse = paths["/admin/fees"]["get"]["responses"][200]["content"]["application/json"];

export function listFees(
  token: string,
  page: number,
  filters: { customer_id?: string; type?: string; method?: string; active?: string } = {},
): Promise<Pick<FeesResponse, "data" | "meta">> {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.customer_id) params.set("customer_id", filters.customer_id);
  if (filters.type) params.set("type", filters.type);
  if (filters.method) params.set("method", filters.method);
  if (filters.active) params.set("active", filters.active);

  return apiPaginatedRequest<FeesResponse["data"][number]>(
    `/admin/fees?${params.toString()}`,
    { token },
  );
}

type CreateFeeOperation = paths["/admin/fees"]["post"];
type CreateFeeBody = CreateFeeOperation["requestBody"]["content"]["application/json"];
type CreateFeeResponse = CreateFeeOperation["responses"][201]["content"]["application/json"];

export function createFee(
  token: string,
  body: CreateFeeBody,
): Promise<CreateFeeResponse["data"]> {
  return apiRequest<CreateFeeResponse["data"]>("/admin/fees", {
    method: "POST",
    token,
    body,
  });
}
