"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { withAdminSession } from "@/app/requireAdminSession";
import type { CustomerFormState } from "@/components/CustomerForm";
import { ApiError } from "@/services/apiClient";
import { createCustomer } from "@/services/customers";

export async function createCustomerAction(
  _prevState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const values = Object.fromEntries(
    ["type", "email", "nick", "first_name", "last_name", "dob", "gender", "is_pep"].map((name) => {
      const value = formData.get(name);
      return [name, typeof value === "string" ? value : ""];
    }),
  );
  type CustomerBody = Parameters<typeof createCustomer>[1];
  const body: CustomerBody = {
    type: values.type as CustomerBody["type"],
    email: values.email,
    ...(values.type === "C"
      ? {
          first_name: values.first_name,
          last_name: values.last_name,
          dob: values.dob,
          gender: values.gender as CustomerBody["gender"],
          is_pep: values.is_pep === "on",
        }
      : { nick: values.nick }),
  };

  let destination: string;

  try {
    const result = await withAdminSession((token) => createCustomer(token, body));
    destination = result.verification_link_sent === false
      ? "/customers?link=pending"
      : "/customers";
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError && error.code === "VALIDATION_ERROR") {
      return { values, fieldErrors: error.errors };
    }

    return { values, formError: "Something went wrong. Please try again." };
  }

  redirect(destination);
}
