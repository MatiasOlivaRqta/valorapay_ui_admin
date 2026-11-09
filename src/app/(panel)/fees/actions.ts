"use server";

import { withAdminSession } from "@/app/requireAdminSession";
import { listCustomers } from "@/services/customers";
import type { components } from "@/types/api";

export async function searchCustomersAction(
  text: string,
): Promise<Pick<components["schemas"]["CustomerResource"], "id" | "email">[]> {
  const search = text.trim();
  if (!search) return [];

  const customers = await withAdminSession((token) => listCustomers(token, 1, { search }));
  return customers.data.map(({ id, email }) => ({ id, email }));
}
