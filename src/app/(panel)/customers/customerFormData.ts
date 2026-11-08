import type { paths } from "@/types/api";

export const UNDERAGE_MESSAGE = "The customer must be at least 18 years old.";

type CustomerBody = paths["/admin/customers"]["post"]["requestBody"]["content"]["application/json"];

export function getCustomerFormValues(formData: FormData): Record<string, string> {
  return Object.fromEntries(
    ["type", "email", "nick", "first_name", "last_name", "dob", "gender", "is_pep"].map((name) => {
      const value = formData.get(name);
      return [name, typeof value === "string" ? value : ""];
    }),
  );
}

export function buildCustomerBody(values: Record<string, string>): CustomerBody {
  return {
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
}
