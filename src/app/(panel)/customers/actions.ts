"use server";

import { unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { withAdminSession } from "@/app/requireAdminSession";
import type { DeactivateCustomerState } from "@/components/DeactivateCustomerButton";
import type { ReactivateCustomerState } from "@/components/ReactivateCustomerButton";
import type { ResendVerificationEmailState } from "@/components/ResendVerificationEmailButton";
import { ApiError } from "@/services/apiClient";
import { deactivateCustomer, reactivateCustomer, resendVerificationEmail } from "@/services/customers";

export async function reactivateCustomerAction(
  _prev: ReactivateCustomerState,
  formData: FormData,
): Promise<ReactivateCustomerState> {
  const customerId = formData.get("id");
  const id = typeof customerId === "string" ? customerId : "";

  try {
    await withAdminSession((token) => reactivateCustomer(token, id));
    revalidatePath("/customers");
    return { result: "reactivated" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "CUSTOMER_NOT_DEACTIVATED" || error.code === "CUSTOMER_NOT_FOUND"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}

export async function deactivateCustomerAction(
  _prev: DeactivateCustomerState,
  formData: FormData,
): Promise<DeactivateCustomerState> {
  const customerId = formData.get("id");
  const id = typeof customerId === "string" ? customerId : "";
  const cvuFate = formData.get("cvu_fate");
  const rawCode = formData.get("code");
  const code = typeof rawCode === "string" ? rawCode : undefined;

  if (cvuFate !== "receive_only" && cvuFate !== "close") {
    return { result: "VALIDATION_ERROR" };
  }

  try {
    await withAdminSession((token) => deactivateCustomer(token, id, cvuFate, code));
    revalidatePath("/customers");
    return { result: "deactivated" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "CUSTOMER_ALREADY_DEACTIVATED" || error.code === "CUSTOMER_NOT_FOUND" ||
      error.code === "INVALID_TWO_FACTOR_CODE" || error.code === "TOO_MANY_TWO_FACTOR_ATTEMPTS" ||
      error.code === "VALIDATION_ERROR" || error.code === "BANK_UNAVAILABLE" ||
      error.code === "CUSTOMER_DEACTIVATION_IN_PROGRESS"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}

export async function resendVerificationEmailAction(
  _prev: ResendVerificationEmailState,
  formData: FormData,
): Promise<ResendVerificationEmailState> {
  const customerId = formData.get("customer_id");
  const id = typeof customerId === "string" ? customerId : "";

  try {
    const result = await withAdminSession((token) => resendVerificationEmail(token, id));
    return { result: result.verification_link_sent ? "sent" : "pending" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "VERIFICATION_EMAIL_COOLDOWN" || error.code === "CUSTOMER_NOT_PENDING"
    )) {
      return { result: error.code };
    }

    return { result: "error" };
  }
}
