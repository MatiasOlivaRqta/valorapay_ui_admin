"use client";

import { useSearchParams } from "next/navigation";
import { FilterSelect } from "./FilterSelect";
import { useCustomerListNavigation } from "./customerListNavigation";

const transferOptions = [
  { value: "", label: "All" },
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

const statusOptions = [
  { value: "", label: "All" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "deactivated", label: "Deactivated" },
];

export function CustomerFilters() {
  const navigate = useCustomerListNavigation();
  const searchParams = useSearchParams();
  const urlTransfer = searchParams.get("transfer");
  const urlStatus = searchParams.get("status");
  const transfer =
    urlTransfer === "true" || urlTransfer === "false" ? urlTransfer : "";
  const status =
    urlStatus === "active" || urlStatus === "pending" || urlStatus === "deactivated" ? urlStatus : "";

  function changeFilter(filter: "transfer" | "status", value: string) {
    navigate({ [filter]: value });
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-3xl border border-border bg-card p-4 sm:flex-row sm:p-6">
      <FilterSelect
        label="Transfers"
        value={transfer}
        options={transferOptions}
        onChange={(value) => changeFilter("transfer", value)}
      />
      <FilterSelect
        label="Status"
        value={status}
        options={statusOptions}
        onChange={(value) => changeFilter("status", value)}
      />
    </div>
  );
}
