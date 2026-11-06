"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function CustomerFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlDeleted = searchParams.get("deleted");
  const urlTransfer = searchParams.get("transfer");
  const deleted =
    urlDeleted === "only" || urlDeleted === "with" ? urlDeleted : "without";
  const transfer =
    urlTransfer === "true" || urlTransfer === "false" ? urlTransfer : "";

  function changeFilter(filter: "deleted" | "transfer", value: string) {
    const params = new URLSearchParams();
    const search = searchParams.get("search");
    if (search !== null) {
      params.set("search", search);
    }
    for (const name of ["deleted", "transfer"] as const) {
      const currentValue = name === filter ? value : searchParams.get(name);
      const defaultValue = name === "deleted" ? "without" : "";
      if (currentValue !== null && currentValue !== defaultValue) {
        params.set(name, currentValue);
      }
    }
    const query = params.toString();
    router.replace(query ? `/customers?${query}` : "/customers");
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <label className="flex flex-1 flex-col gap-1">
        Deleted
        <select
          value={deleted}
          onChange={(event) => changeFilter("deleted", event.target.value)}
          className="h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <option value="without">Not deleted</option>
          <option value="only">Deleted</option>
          <option value="with">All</option>
        </select>
      </label>
      <label className="flex flex-1 flex-col gap-1">
        Transfers
        <select
          value={transfer}
          onChange={(event) => changeFilter("transfer", event.target.value)}
          className="h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <option value="">All</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </label>
    </div>
  );
}
