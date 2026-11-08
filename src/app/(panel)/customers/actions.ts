"use server";

import { unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { withAdminSession } from "@/app/requireAdminSession";
import type { CustomerFormState } from "@/components/CustomerForm";
import type { DeactivateCustomerState } from "@/components/DeactivateCustomerButton";
import type { ReactivateCustomerState } from "@/components/ReactivateCustomerButton";
import type { ResendVerificationEmailState } from "@/components/ResendVerificationEmailButton";
import { ApiError } from "@/services/apiClient";
import { deactivateCustomer, reactivateCustomer, resendVerificationEmail, updateCustomer } from "@/services/customers";
import { buildCustomerBody, getCustomerFormValues, UNDERAGE_MESSAGE } from "./customerFormData";

export async function updateCustomerAction(
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const customerId = formData.get("customer_id");
  const id = typeof customerId === "string" ? customerId : "";
  const values = getCustomerFormValues(formData);
  const body = buildCustomerBody(values);

  try {
    const result = await withAdminSession((token) => updateCustomer(token, id, body));
    revalidatePath("/customers");
    if (result.confirmation_link_sent === true) {
      return { saved: true, notice: "A confirmation link was sent to the new email." };
    }
    return { saved: true };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError) {
      if (error.code === "EMAIL_DELIVERY_FAILED") {
        return { values, formError: "The confirmation email could not be sent. Please try again." };
      }
      if (error.code === "CUSTOMER_UNDERAGE") {
        return { values, fieldErrors: { dob: [UNDERAGE_MESSAGE] } };
      }
      if (error.code === "VALIDATION_ERROR") {
        return { values, fieldErrors: error.errors };
      }
      if (error.code === "CUSTOMER_ALREADY_DEACTIVATED") {
        return { values, formError: "This customer is deactivated." };
      }
      if (error.code === "CUSTOMER_NOT_FOUND") {
        return { values, formError: "This customer no longer exists." };
      }
    }

    return { values, formError: "Something went wrong. Please try again." };
  }
}

export async function reactivateCustomerAction(
  _prev: ReactivateCustomerState,
  formData: FormData,
): Promise<ReactivateCustomerState> {
  const customerId = formData.get("customer_id");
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
  const customerId = formData.get("customer_id");
  const id = typeof customerId === "string" ? customerId : "";

  try {
    await withAdminSession((token) => deactivateCustomer(token, id));
    revalidatePath("/customers");
    return { result: "deactivated" };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && (
      error.code === "CUSTOMER_ALREADY_DEACTIVATED" || error.code === "CUSTOMER_NOT_FOUND"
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
