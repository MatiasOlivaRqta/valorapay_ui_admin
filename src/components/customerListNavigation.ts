"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const pendingQueries = new Map<string, { query: string; baseQuery: string }>();

export function resetCustomerListNavigation() {
  pendingQueries.clear();
}

export function useCustomerListNavigation() {
  return useListNavigation("/customers", [
    { name: "search", default: "" },
    { name: "deleted", default: "without" },
    { name: "transfer", default: "" },
    { name: "active", default: "" },
  ]);
}

export function useListNavigation(
  pathname: string,
  params: readonly { name: string; default: string }[],
) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const latestSearchParams = useRef(searchParams);

  useEffect(() => {
    latestSearchParams.current = searchParams;
    const pending = pendingQueries.get(pathname);
    if (pending && pending.baseQuery !== searchParams.toString()) {
      pendingQueries.delete(pathname);
    }
  }, [pathname, searchParams]);

  return function navigate(changes: Record<string, string | undefined>) {
    const baseQuery = latestSearchParams.current.toString();
    const pending = pendingQueries.get(pathname);
    const current = new URLSearchParams(
      pending?.baseQuery === baseQuery ? pending.query : baseQuery,
    );
    const nextParams = new URLSearchParams();

    for (const { name, default: defaultValue } of params) {
      const value = changes[name] ?? current.get(name);
      if (value !== null && value !== "" && value !== defaultValue) {
        nextParams.set(name, value);
      }
    }

    const query = nextParams.toString();
    pendingQueries.set(pathname, { query, baseQuery });
    router.replace(query ? `${pathname}?${query}` : pathname);
  };
}
