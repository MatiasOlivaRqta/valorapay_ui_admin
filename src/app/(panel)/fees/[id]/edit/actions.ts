"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { withAdminSession } from "@/app/requireAdminSession";
import type { EditFeeFormState } from "@/components/EditFeeForm";
import type { DeactivateFeeFormState } from "@/components/DeactivateFeeForm";
import { ApiError } from "@/services/apiClient";
import { deactivateFee, updateFee } from "@/services/fees";
import { parseFeeDecimal } from "../../parseFeeDecimal";

const MAX_FIXED_AMOUNT_CENTS = 99999999;

export async function updateFeeAction(
  feeId: string,
  _prevState: EditFeeFormState,
  formData: FormData,
): Promise<EditFeeFormState> {
  const values = {
    customer_id: String(formData.get("customer_id") ?? ""),
    customer_email: String(formData.get("customer_email") ?? ""),
    cvu_id: String(formData.get("cvu_id") ?? ""),
    cvu_label: String(formData.get("cvu_label") ?? ""),
    type: String(formData.get("type") ?? "DEP"),
    method: String(formData.get("method") ?? "cvu"),
    fee_percentage: String(formData.get("fee_percentage") ?? ""),
    fee_fix: String(formData.get("fee_fix") ?? ""),
    code: String(formData.get("code") ?? ""),
  };
  const percentage = parseFeeDecimal(values.fee_percentage);
  const fixedAmount = parseFeeDecimal(values.fee_fix);

  if (percentage === null || percentage > 10000) {
    return {
      values,
      fieldErrors: {
        fee_percentage: ["Enter a percentage between 0 and 100 with up to 2 decimals."],
      },
    };
  }

  if (fixedAmount === null || fixedAmount > MAX_FIXED_AMOUNT_CENTS) {
    return {
      values,
      fieldErrors: {
        fee_fix: ["Enter an amount between 0 and 999999.99 with up to 2 decimals."],
      },
    };
  }

  try {
    await withAdminSession((token) => updateFee(token, feeId, {
      customer_id: values.customer_id || null,
      ...(values.customer_id && values.cvu_id ? { cvu_id: values.cvu_id } : {}),
      type: values.type as Parameters<typeof updateFee>[2]["type"],
      method: values.method as Parameters<typeof updateFee>[2]["method"],
      fee_percentage: percentage,
      fee_fix: fixedAmount,
      code: values.code,
    }));
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && error.code === "INVALID_TWO_FACTOR_CODE") {
      return { values, fieldErrors: { code: ["The code is not valid. Try again."] } };
    }

    if (error instanceof ApiError && error.code === "TOO_MANY_TWO_FACTOR_ATTEMPTS") {
      return { values, formError: "Too many wrong codes. Try again in a few minutes." };
    }

    if (error instanceof ApiError && error.code === "FEE_NOT_ACTIVE") {
      return { values, formError: "This fee is no longer active and can't be edited." };
    }

    if (error instanceof ApiError && error.code === "ACTIVE_FEE_ALREADY_EXISTS") {
      return { values, formError: "An active fee already exists for this customer, account, type and method." };
    }

    if (error instanceof ApiError && error.code === "CUSTOMER_NOT_ELIGIBLE") {
      return { values, fieldErrors: { customer_id: ["This customer cannot receive new fees."] } };
    }

    if (error instanceof ApiError && error.code === "CVU_NOT_AVAILABLE_FOR_FEE") {
      return { values, fieldErrors: { cvu_id: ["This account cannot receive new fees."] } };
    }

    if (error instanceof ApiError && error.code === "VALIDATION_ERROR") {
      return { values, fieldErrors: error.errors };
    }

    return { values, formError: "Something went wrong. Please try again." };
  }

  (await cookies()).set("fee_notice", "updated", { maxAge: 10, path: "/", sameSite: "lax" });
  revalidatePath("/fees", "layout");
  redirect("/fees");
}

export async function deactivateFeeAction(
  feeId: string,
  _prevState: DeactivateFeeFormState,
  formData: FormData,
): Promise<DeactivateFeeFormState> {
  const values = { code: String(formData.get("code") ?? "") };

  try {
    await withAdminSession((token) => deactivateFee(token, feeId, values));
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && error.code === "INVALID_TWO_FACTOR_CODE") {
      return { values, fieldErrors: { code: ["The code is not valid. Try again."] } };
    }

    if (error instanceof ApiError && error.code === "TOO_MANY_TWO_FACTOR_ATTEMPTS") {
      return { values, formError: "Too many wrong codes. Try again in a few minutes." };
    }

    if (error instanceof ApiError && error.code === "FEE_ALREADY_INACTIVE") {
      return { values, formError: "This fee is already inactive." };
    }

    if (error instanceof ApiError && error.code === "VALIDATION_ERROR") {
      return { values, fieldErrors: error.errors };
    }

    return { values, formError: "Something went wrong. Please try again." };
  }

  revalidatePath("/fees", "layout");
  redirect("/fees");
}
