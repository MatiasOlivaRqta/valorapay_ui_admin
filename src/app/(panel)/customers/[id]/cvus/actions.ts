"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import type { NewCvuState } from "@/components/NewCvuButton";
import type { ChangeAliasState } from "@/components/ChangeAliasButton";
import { ApiError } from "@/services/apiClient";
import { changeCvuAlias, openCustomerCvu } from "@/services/cvus";

export async function changeCvuAliasAction(
  _prevState: ChangeAliasState,
  formData: FormData,
): Promise<ChangeAliasState> {
  const customerIdValue = formData.get("customerId");
  const customerId = typeof customerIdValue === "string" ? customerIdValue : "";
  const cvuIdValue = formData.get("cvuId");
  const cvuId = typeof cvuIdValue === "string" ? cvuIdValue : "";
  const aliasValue = formData.get("alias");
  const alias = typeof aliasValue === "string" ? aliasValue : "";

  try {
    await withAdminSession((token) => changeCvuAlias(token, customerId, cvuId, alias));
    revalidatePath(`/customers/${customerId}/cvus`);
    return { result: "changed" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "ALIAS_ALREADY_TAKEN" ||
      error.code === "VALIDATION_ERROR" ||
      error.code === "CVU_NOT_FOUND" ||
      error.code === "BANK_UNAVAILABLE"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}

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
