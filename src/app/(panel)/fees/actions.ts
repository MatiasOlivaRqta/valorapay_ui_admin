"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import type { ReactivateFeeState } from "@/components/ReactivateFeeButton";
import { ApiError } from "@/services/apiClient";
import { listCustomers } from "@/services/customers";
import { reactivateFee } from "@/services/fees";
import type { components } from "@/types/api";

export async function reactivateFeeAction(
  _prev: ReactivateFeeState,
  formData: FormData,
): Promise<ReactivateFeeState> {
  const feeId = formData.get("id");
  const id = typeof feeId === "string" ? feeId : "";

  try {
    await withAdminSession((token) => reactivateFee(token, id));
    revalidatePath("/fees", "layout");
    return { result: "reactivated" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "FEE_NOT_FOUND" ||
      error.code === "FEE_ALREADY_ACTIVE" ||
      error.code === "ACTIVE_FEE_ALREADY_EXISTS" ||
      error.code === "CUSTOMER_NOT_ELIGIBLE"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}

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
