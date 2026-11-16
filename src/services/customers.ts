import "server-only";

import type { components, paths } from "@/types/api";
import { apiPaginatedRequest, apiRequest } from "./apiClient";

type CustomersResponse =
  paths["/admin/customers"]["get"]["responses"][200]["content"]["application/json"];

type CreateCustomerOperation = paths["/admin/customers"]["post"];
type CreateCustomerBody = CreateCustomerOperation["requestBody"]["content"]["application/json"];
type CreateCustomerResponse = CreateCustomerOperation["responses"][201]["content"]["application/json"];

type GetCustomerResponse = paths["/admin/customers/{customer}"]["get"]["responses"][200]["content"]["application/json"];

export function getCustomer(token: string, id: string): Promise<GetCustomerResponse["data"]> {
  return apiRequest<GetCustomerResponse["data"]>(`/admin/customers/${encodeURIComponent(id)}`, { token });
}

type UpdateCustomerOperation = paths["/admin/customers/{customer}"]["patch"];
type UpdateCustomerBody = UpdateCustomerOperation["requestBody"]["content"]["application/json"];
type UpdateCustomerResponse = UpdateCustomerOperation["responses"][200]["content"]["application/json"];

export function updateCustomer(
  token: string,
  customerId: string,
  body: UpdateCustomerBody,
): Promise<UpdateCustomerResponse["data"]> {
  return apiRequest<UpdateCustomerResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}`, {
    method: "PATCH",
    token,
    body,
  });
}

type ResendVerificationEmailOperation = paths["/admin/customers/{customer}/verification-email"]["post"];
type ResendVerificationEmailResponse = ResendVerificationEmailOperation["responses"][200]["content"]["application/json"];

type DeactivateCustomerResponse = paths["/admin/customers/{customer}"]["delete"]["responses"][200]["content"]["application/json"];

type ReactivateCustomerResponse = paths["/admin/customers/{customer}/reactivate"]["patch"]["responses"][200]["content"]["application/json"];

export function reactivateCustomer(
  token: string,
  customerId: string,
): Promise<ReactivateCustomerResponse["data"]> {
  return apiRequest<ReactivateCustomerResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}/reactivate`, {
    method: "PATCH",
    token,
  });
}

export function deactivateCustomer(
  token: string,
  customerId: string,
  cvuFate: components["schemas"]["CvuFate"],
  code?: string,
): Promise<DeactivateCustomerResponse["data"]> {
  return apiRequest<DeactivateCustomerResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}`, {
    method: "DELETE",
    token,
    body: { cvu_fate: cvuFate, ...(code !== undefined ? { code } : {}) },
  });
}

export function resendVerificationEmail(
  token: string,
  customerId: string,
): Promise<ResendVerificationEmailResponse["data"]> {
  return apiRequest<ResendVerificationEmailResponse["data"]>(`/admin/customers/${encodeURIComponent(customerId)}/verification-email`, {
    method: "POST",
    token,
  });
}

export function createCustomer(
  token: string,
  body: CreateCustomerBody,
): Promise<CreateCustomerResponse["data"]> {
  return apiRequest<CreateCustomerResponse["data"]>("/admin/customers", {
    method: "POST",
    token,
    body,
  });
}

export function listCustomers(
  token: string,
  page: number,
  filters: { search?: string; deleted?: string; transfer?: string; active?: string } = {},
): Promise<Pick<CustomersResponse, "data" | "meta">> {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.search) params.set("search", filters.search);
  if (filters.deleted) params.set("deleted", filters.deleted);
  if (filters.transfer) params.set("transfer", filters.transfer);
  if (filters.active) params.set("active", filters.active);

  return apiPaginatedRequest<components["schemas"]["CustomerListResource"]>(
    `/admin/customers?${params.toString()}`,
    { token },
  );
}
