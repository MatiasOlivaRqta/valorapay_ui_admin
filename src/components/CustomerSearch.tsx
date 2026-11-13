"use client";

import { ListSearch } from "./ListSearch";
import { useCustomerListNavigation } from "./customerListNavigation";

export function CustomerSearch() {
  const navigate = useCustomerListNavigation();
  return <ListSearch label="Search customers" navigate={navigate} />;
}
