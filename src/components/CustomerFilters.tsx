"use client";

import { useSearchParams } from "next/navigation";
import { FilterSelect } from "./FilterSelect";
import { useCustomerListNavigation } from "./customerListNavigation";

const deletedOptions = [
  { value: "without", label: "Not deleted" },
  { value: "only", label: "Deleted" },
  { value: "with", label: "All" },
];

const transferOptions = [
  { value: "", label: "All" },
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

const activeOptions = [
  { value: "", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export function CustomerFilters() {
  const navigate = useCustomerListNavigation();
  const searchParams = useSearchParams();
  const urlDeleted = searchParams.get("deleted");
  const urlTransfer = searchParams.get("transfer");
  const urlActive = searchParams.get("active");
  const deleted =
    urlDeleted === "only" || urlDeleted === "with" ? urlDeleted : "without";
  const transfer =
    urlTransfer === "true" || urlTransfer === "false" ? urlTransfer : "";
  const active =
    urlActive === "true" || urlActive === "false" ? urlActive : "";

  function changeFilter(filter: "deleted" | "transfer" | "active", value: string) {
    navigate({ [filter]: value });
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-3xl border border-border bg-card p-4 sm:flex-row sm:p-6">
      <FilterSelect
        label="Deleted"
        value={deleted}
        options={deletedOptions}
        onChange={(value) => changeFilter("deleted", value)}
      />
      <FilterSelect
        label="Transfers"
        value={transfer}
        options={transferOptions}
        onChange={(value) => changeFilter("transfer", value)}
      />
      <FilterSelect
        label="Status"
        value={active}
        options={activeOptions}
        onChange={(value) => changeFilter("active", value)}
      />
    </div>
  );
}
