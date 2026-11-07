"use server";

import { unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import type { ResendVerificationEmailState } from "@/components/ResendVerificationEmailButton";
import { ApiError } from "@/services/apiClient";
import { resendVerificationEmail } from "@/services/customers";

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
