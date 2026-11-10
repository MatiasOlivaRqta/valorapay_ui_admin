"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";
import { withAdminSession } from "@/app/requireAdminSession";
import type { CustomerFormState } from "@/components/CustomerForm";
import { ApiError } from "@/services/apiClient";
import { updateCustomer } from "@/services/customers";
import { buildCustomerBody, getCustomerFormValues, UNDERAGE_MESSAGE } from "../../customerFormData";

export async function updateCustomerAction(
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const customerId = formData.get("customer_id");
  const id = typeof customerId === "string" ? customerId : "";
  const values = getCustomerFormValues(formData);
  const body = buildCustomerBody(values);

  let confirmationLinkSent = false;

  try {
    const result = await withAdminSession((token) => updateCustomer(token, id, body));
    confirmationLinkSent = result.confirmation_link_sent === true;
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

  revalidatePath("/customers");
  redirect(confirmationLinkSent ? "/customers?email=changed" : "/customers");
  return {};
}
