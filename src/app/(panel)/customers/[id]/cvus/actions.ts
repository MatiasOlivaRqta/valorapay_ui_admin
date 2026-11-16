"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import type { NewCvuState } from "@/components/NewCvuButton";
import type { ChangeAliasState } from "@/components/ChangeAliasButton";
import type { DeactivateCvuState } from "@/components/DeactivateCvuButton";
import type { ReactivateCvuState } from "@/components/ReactivateCvuButton";
import type { CloseCvuState } from "@/components/CloseCvuButton";
import { ApiError } from "@/services/apiClient";
import { changeCvuAlias, closeCvu, deactivateCvu, openCustomerCvu, reactivateCvu } from "@/services/cvus";

export async function closeCvuAction(
  _prevState: CloseCvuState,
  formData: FormData,
): Promise<CloseCvuState> {
  const customerIdValue = formData.get("customerId");
  const customerId = typeof customerIdValue === "string" ? customerIdValue : "";
  const cvuIdValue = formData.get("cvuId");
  const cvuId = typeof cvuIdValue === "string" ? cvuIdValue : "";
  const codeValue = formData.get("code");
  const code = typeof codeValue === "string" ? codeValue : "";

  try {
    await withAdminSession((token) => closeCvu(token, customerId, cvuId, code));
    revalidatePath(`/customers/${customerId}/cvus`);
    return { result: "closed" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "INVALID_TWO_FACTOR_CODE" ||
      error.code === "TOO_MANY_TWO_FACTOR_ATTEMPTS" ||
      error.code === "VALIDATION_ERROR" ||
      error.code === "CVU_ALREADY_CLOSED" ||
      error.code === "CVU_NOT_FOUND" ||
      error.code === "BANK_UNAVAILABLE"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}

export async function deactivateCvuAction(
  _prevState: DeactivateCvuState,
  formData: FormData,
): Promise<DeactivateCvuState> {
  const customerIdValue = formData.get("customerId");
  const customerId = typeof customerIdValue === "string" ? customerIdValue : "";
  const cvuIdValue = formData.get("cvuId");
  const cvuId = typeof cvuIdValue === "string" ? cvuIdValue : "";
  const codeValue = formData.get("code");
  const code = typeof codeValue === "string" ? codeValue : "";

  try {
    await withAdminSession((token) => deactivateCvu(token, customerId, cvuId, code));
    revalidatePath(`/customers/${customerId}/cvus`);
    return { result: "deactivated" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "INVALID_TWO_FACTOR_CODE" ||
      error.code === "TOO_MANY_TWO_FACTOR_ATTEMPTS" ||
      error.code === "VALIDATION_ERROR" ||
      error.code === "CVU_ALREADY_INACTIVE" ||
      error.code === "CUSTOMER_DEACTIVATED" ||
      error.code === "CVU_NOT_FOUND"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}

export async function reactivateCvuAction(
  _prevState: ReactivateCvuState,
  formData: FormData,
): Promise<ReactivateCvuState> {
  const customerIdValue = formData.get("customerId");
  const customerId = typeof customerIdValue === "string" ? customerIdValue : "";
  const cvuIdValue = formData.get("cvuId");
  const cvuId = typeof cvuIdValue === "string" ? cvuIdValue : "";

  try {
    await withAdminSession((token) => reactivateCvu(token, customerId, cvuId));
    revalidatePath(`/customers/${customerId}/cvus`);
    return { result: "reactivated" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "CVU_ALREADY_ACTIVE" ||
      error.code === "CUSTOMER_DEACTIVATED" ||
      error.code === "CVU_NOT_FOUND"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}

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
