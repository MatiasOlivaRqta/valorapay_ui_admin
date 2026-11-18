"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FilterSelect } from "./FilterSelect";

const typeOptions = [
  { value: "", label: "All" },
  { value: "DEP", label: "Deposit" },
  { value: "WDW", label: "Withdrawal" },
];

const methodOptions = [
  { value: "", label: "All" },
  { value: "cvu", label: "CVU" },
  { value: "card", label: "Card" },
  { value: "qr", label: "QR" },
];

const activeOptions = [
  { value: "", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

type FeeFiltersProps = {
  pathname?: string;
  cvuOptions?: { value: string; label: string }[];
};

export function FeeFilters({ pathname = "/fees", cvuOptions }: FeeFiltersProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function changeFilter(filter: "type" | "method" | "active" | "cvu_id", value: string): void {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value) params.set(filter, value);
    else params.delete(filter);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4 [&_select]:h-11 [&_select]:py-0">
      {cvuOptions && <FilterSelect label="CVU" value={searchParams.get("cvu_id") ?? ""} options={[{ value: "", label: "All" }, ...cvuOptions]} onChange={(value) => changeFilter("cvu_id", value)} />}
      <FilterSelect label="Type" value={searchParams.get("type") ?? ""} options={typeOptions} onChange={(value) => changeFilter("type", value)} />
      <FilterSelect label="Method" value={searchParams.get("method") ?? ""} options={methodOptions} onChange={(value) => changeFilter("method", value)} />
      <FilterSelect label="Status" value={searchParams.get("active") ?? ""} options={activeOptions} onChange={(value) => changeFilter("active", value)} />
    </div>
  );
}
