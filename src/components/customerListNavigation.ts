"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type CustomerListChanges = {
  search?: string;
  deleted?: string;
  transfer?: string;
  active?: string;
};

let pending: { query: string; baseQuery: string } | undefined;

export function resetCustomerListNavigation() {
  pending = undefined;
}

export function useCustomerListNavigation() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const latestSearchParams = useRef(searchParams);

  useEffect(() => {
    latestSearchParams.current = searchParams;
    if (pending && pending.baseQuery !== searchParams.toString()) {
      resetCustomerListNavigation();
    }
  }, [searchParams]);

  return function navigate(changes: CustomerListChanges) {
    const baseQuery = latestSearchParams.current.toString();
    const current = new URLSearchParams(
      pending?.baseQuery === baseQuery ? pending.query : baseQuery,
    );
    const params = new URLSearchParams();

    for (const name of ["search", "deleted", "transfer", "active"] as const) {
      const value = changes[name] ?? current.get(name);
      const defaultValue = name === "deleted" ? "without" : "";
      if (value !== null && value !== "" && value !== defaultValue) {
        params.set(name, value);
      }
    }

    const query = params.toString();
    pending = { query, baseQuery };
    router.replace(query ? `/customers?${query}` : "/customers");
  };
}
