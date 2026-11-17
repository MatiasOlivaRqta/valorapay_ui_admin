import "server-only";

import type { paths } from "@/types/api";
import { apiPaginatedRequest, apiRequest } from "./apiClient";

type ReactivateFeeResponse = paths["/admin/fees/{id}/reactivate"]["post"]["responses"][200]["content"]["application/json"];

export function reactivateFee(token: string, id: string): Promise<ReactivateFeeResponse["data"]> {
  return apiRequest<ReactivateFeeResponse["data"]>(`/admin/fees/${encodeURIComponent(id)}/reactivate`, {
    method: "POST",
    token,
  });
}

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

type CustomerFeesResponse = paths["/admin/customers/{customer}/fees"]["get"]["responses"][200]["content"]["application/json"];

export function listCustomerFees(
  token: string,
  customerId: string,
  page: number,
  filters: { cvu_id?: string; type?: string; method?: string; active?: string } = {},
): Promise<Pick<CustomerFeesResponse, "data" | "meta">> {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.cvu_id) params.set("cvu_id", filters.cvu_id);
  if (filters.type) params.set("type", filters.type);
  if (filters.method) params.set("method", filters.method);
  if (filters.active) params.set("active", filters.active);

  return apiPaginatedRequest<CustomerFeesResponse["data"][number]>(
    `/admin/customers/${encodeURIComponent(customerId)}/fees?${params.toString()}`,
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

type GetFeeResponse = paths["/admin/fees/{id}"]["get"]["responses"][200]["content"]["application/json"];
type UpdateFeeOperation = paths["/admin/fees/{id}"]["patch"];
type UpdateFeeBody = UpdateFeeOperation["requestBody"]["content"]["application/json"];
type UpdateFeeResponse = UpdateFeeOperation["responses"][200]["content"]["application/json"];

export function getFee(token: string, id: string): Promise<GetFeeResponse["data"]> {
  return apiRequest<GetFeeResponse["data"]>(`/admin/fees/${encodeURIComponent(id)}`, { token });
}

export function updateFee(
  token: string,
  id: string,
  body: UpdateFeeBody,
): Promise<UpdateFeeResponse["data"]> {
  return apiRequest<UpdateFeeResponse["data"]>(`/admin/fees/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body,
  });
}

type DeactivateFeeOperation = paths["/admin/fees/{id}/deactivate"]["post"];
type DeactivateFeeBody = DeactivateFeeOperation["requestBody"]["content"]["application/json"];
type DeactivateFeeResponse = DeactivateFeeOperation["responses"][200]["content"]["application/json"];

export function deactivateFee(
  token: string,
  id: string,
  body: DeactivateFeeBody,
): Promise<DeactivateFeeResponse["data"]> {
  return apiRequest<DeactivateFeeResponse["data"]>(`/admin/fees/${encodeURIComponent(id)}/deactivate`, {
    method: "POST",
    token,
    body,
  });
}
