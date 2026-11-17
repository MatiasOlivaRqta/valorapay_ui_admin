"use client";

import type { components } from "@/types/api";
import { SearchBox } from "./SearchBox";

export type CustomerMatch = Pick<components["schemas"]["CustomerResource"], "id" | "email">;

type CustomerSearchBoxProps = {
  searchAction: (text: string) => Promise<CustomerMatch[]>;
  value: CustomerMatch | null;
  onSelect: (customer: CustomerMatch | null) => void;
};

export function CustomerSearchBox(props: CustomerSearchBoxProps) {
  return (
    <SearchBox
      {...props}
      label="Customer"
      listLabel="Customers"
      errorMessage="Could not search customers. Please try again."
      emptyMessage=""
      optionLabel={(customer) => customer.email}
    />
  );
}
