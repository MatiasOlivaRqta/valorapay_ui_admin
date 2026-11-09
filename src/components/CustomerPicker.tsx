"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { CustomerSearchBox } from "./CustomerSearchBox";
import type { CustomerMatch } from "./CustomerSearchBox";

type CustomerPickerProps = {
  searchAction: (text: string) => Promise<CustomerMatch[]>;
};

export function CustomerPicker({ searchAction }: CustomerPickerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const customerId = searchParams.get("customer_id");
  const customerEmail = searchParams.get("customer_email") ?? "";
  const value = customerId || customerEmail
    ? { id: customerId ?? "", email: customerEmail }
    : null;

  function selectCustomer(customer: CustomerMatch | null): void {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (customer) {
      params.set("customer_id", customer.id);
      params.set("customer_email", customer.email);
    } else {
      params.delete("customer_id");
      params.delete("customer_email");
    }
    const query = params.toString();
    router.replace(query ? `/fees?${query}` : "/fees");
  }

  return <CustomerSearchBox searchAction={searchAction} value={value} onSelect={selectCustomer} />;
}
