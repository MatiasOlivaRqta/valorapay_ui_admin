"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import type { CustomerFormState } from "@/components/CustomerForm";
import { ApiError } from "@/services/apiClient";
import { createCustomer } from "@/services/customers";
import { buildCustomerBody, getCustomerFormValues, UNDERAGE_MESSAGE } from "../customerFormData";

export async function createCustomerAction(
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const values = getCustomerFormValues(formData);
  const body = buildCustomerBody(values);

  let destination: string;

  try {
    const result = await withAdminSession((token) => createCustomer(token, body));
    destination = result.verification_link_sent === false
      ? "/customers?link=pending"
      : "/customers";
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && error.code === "CUSTOMER_UNDERAGE") {
      return { values, fieldErrors: { dob: [UNDERAGE_MESSAGE] } };
    }

    if (error instanceof ApiError && error.code === "VALIDATION_ERROR") {
      return { values, fieldErrors: error.errors };
    }

    return { values, formError: "Something went wrong. Please try again." };
  }

  redirect(destination);
}
