"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import type { NewCvuState } from "@/components/NewCvuButton";
import { ApiError } from "@/services/apiClient";
import { openCustomerCvu } from "@/services/cvus";

export async function openCvuAction(
  _prevState: NewCvuState,
  formData: FormData,
): Promise<NewCvuState> {
  const customerIdValue = formData.get("customerId");
  const customerId = typeof customerIdValue === "string" ? customerIdValue : "";
  const aliasValue = formData.get("alias");
  const alias = typeof aliasValue === "string" && aliasValue !== "" ? aliasValue : null;

  try {
    await withAdminSession((token) => openCustomerCvu(token, customerId, alias));
    revalidatePath(`/customers/${customerId}/cvus`);
    return { result: "created" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "ALIAS_ALREADY_TAKEN" ||
      error.code === "VALIDATION_ERROR" ||
      error.code === "CUSTOMER_NOT_ACTIVE" ||
      error.code === "CUSTOMER_WITHOUT_TAX_ID" ||
      error.code === "CUSTOMER_NOT_FOUND" ||
      error.code === "BANK_UNAVAILABLE"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}
