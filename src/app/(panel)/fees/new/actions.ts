"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { withAdminSession } from "@/app/requireAdminSession";
import type { FeeFormState } from "@/components/FeeForm";
import { ApiError } from "@/services/apiClient";
import { createFee } from "@/services/fees";
import { parseFeeDecimal } from "../parseFeeDecimal";

const MAX_FIXED_AMOUNT_CENTS = 99999999;

export async function createFeeAction(
  _prevState: FeeFormState,
  formData: FormData,
): Promise<FeeFormState> {
  const values = {
    type: String(formData.get("type") ?? ""),
    method: String(formData.get("method") ?? ""),
    fee_percentage: String(formData.get("fee_percentage") ?? ""),
    fee_fix: String(formData.get("fee_fix") ?? ""),
    customer_id: String(formData.get("customer_id") ?? ""),
    customer_email: String(formData.get("customer_email") ?? ""),
    cvu_id: String(formData.get("cvu_id") ?? ""),
    cvu_label: String(formData.get("cvu_label") ?? ""),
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

  const body: Parameters<typeof createFee>[1] = {
    type: values.type as Parameters<typeof createFee>[1]["type"],
    method: values.method as Parameters<typeof createFee>[1]["method"],
    fee_percentage: percentage,
    fee_fix: fixedAmount,
    ...(values.customer_id ? { customer_id: values.customer_id } : {}),
    ...(values.customer_id && values.cvu_id ? { cvu_id: values.cvu_id } : {}),
  };

  try {
    await withAdminSession((token) => createFee(token, body));
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && error.code === "CVU_NOT_AVAILABLE_FOR_FEE") {
      return {
        values,
        fieldErrors: { cvu_id: ["This account cannot receive new fees."] },
      };
    }

    if (error instanceof ApiError && error.code === "CUSTOMER_NOT_ELIGIBLE") {
      return {
        values,
        fieldErrors: { customer_id: ["This customer cannot receive new fees."] },
      };
    }

    if (error instanceof ApiError && error.code === "ACTIVE_FEE_ALREADY_EXISTS") {
      return {
        values,
        formError: "An active default fee already exists for this type and method.",
      };
    }

    if (error instanceof ApiError && error.code === "VALIDATION_ERROR") {
      return { values, fieldErrors: error.errors };
    }

    return { values, formError: "Something went wrong. Please try again." };
  }

  (await cookies()).set("fee_notice", "created", { maxAge: 10, path: "/", sameSite: "lax" });
  revalidatePath("/fees", "layout");
  redirect("/fees");
}
