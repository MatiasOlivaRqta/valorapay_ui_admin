"use server";

import { withAdminSession } from "@/app/requireAdminSession";
import { listCustomers } from "@/services/customers";
import type { components } from "@/types/api";

export async function searchCustomersAction(
  text: string,
  options?: { activeOnly?: boolean },
): Promise<Pick<components["schemas"]["CustomerResource"], "id" | "email">[]> {
  const search = text.trim();
  if (!search) return [];

  const filters = options?.activeOnly ? { search, active: "true" } : { search };
  const customers = await withAdminSession((token) => listCustomers(token, 1, filters));
  return customers.data.map(({ id, email }) => ({ id, email }));
}

export async function searchActiveCustomersAction(
  text: string,
): Promise<Pick<components["schemas"]["CustomerResource"], "id" | "email">[]> {
  return searchCustomersAction(text, { activeOnly: true });
}
