import "server-only";

import type { paths } from "@/types/api";
import { apiPaginatedRequest, apiRequest } from "./apiClient";

type CustomerCvusResponse = paths["/admin/customers/{customer}/cvus"]["get"]["responses"][200]["content"]["application/json"];
type OpenCustomerCvuResponse = paths["/admin/customers/{customer}/cvus"]["post"]["responses"][201]["content"]["application/json"];
type ChangeCvuAliasResponse = paths["/admin/customers/{customer}/cvus/{cvu}/alias"]["put"]["responses"][200]["content"]["application/json"];
type DeactivateCvuResponse = paths["/admin/customers/{customer}/cvus/{cvu}/deactivate"]["post"]["responses"][200]["content"]["application/json"];
type ReactivateCvuResponse = paths["/admin/customers/{customer}/cvus/{cvu}/reactivate"]["post"]["responses"][200]["content"]["application/json"];
type CloseCvuResponse = paths["/admin/customers/{customer}/cvus/{cvu}/close"]["post"]["responses"][200]["content"]["application/json"];

export function closeCvu(token: string, customerId: string, cvuId: string, code: string): Promise<CloseCvuResponse["data"]> {
  return apiRequest<CloseCvuResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}/cvus/${encodeURIComponent(cvuId)}/close`, {
    method: "POST",
    token,
    body: { code },
  });
}

export function deactivateCvu(token: string, customerId: string, cvuId: string, code: string): Promise<DeactivateCvuResponse["data"]> {
  return apiRequest<DeactivateCvuResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}/cvus/${encodeURIComponent(cvuId)}/deactivate`, {
    method: "POST",
    token,
    body: { code },
  });
}

export function reactivateCvu(token: string, customerId: string, cvuId: string): Promise<ReactivateCvuResponse["data"]> {
  return apiRequest<ReactivateCvuResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}/cvus/${encodeURIComponent(cvuId)}/reactivate`, {
    method: "POST",
    token,
  });
}

export function changeCvuAlias(
  token: string,
  customerId: string,
  cvuId: string,
  alias: string,
): Promise<ChangeCvuAliasResponse["data"]> {
  return apiRequest<ChangeCvuAliasResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}/cvus/${encodeURIComponent(cvuId)}/alias`, {
    method: "PUT",
    token,
    body: { alias },
  });
}

export function openCustomerCvu(
  token: string,
  customerId: string,
  alias: string | null,
): Promise<OpenCustomerCvuResponse["data"]> {
  return apiRequest<OpenCustomerCvuResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}/cvus`, {
    method: "POST",
    token,
    body: { alias },
  });
}

export function listCustomerCvus(
  token: string,
  customerId: string,
  page: number,
  filters?: { search?: string; active?: string; per_page?: number },
): Promise<Pick<CustomerCvusResponse, "data" | "meta">> {
  const params = new URLSearchParams({ page: String(page) });
  if (filters?.search) params.set("search", filters.search);
  if (filters?.active) params.set("active", filters.active);
  if (filters?.per_page !== undefined) params.set("per_page", String(filters.per_page));

  return apiPaginatedRequest<CustomerCvusResponse["data"][number], CustomerCvusResponse["meta"]>(
    `/admin/customers/${encodeURIComponent(customerId)}/cvus?${params.toString()}`,
    { token },
  );
}
