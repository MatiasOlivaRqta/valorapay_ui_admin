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

export function FeeFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function changeFilter(filter: "type" | "method" | "active", value: string): void {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value) params.set(filter, value);
    else params.delete(filter);
    const query = params.toString();
    router.replace(query ? `/fees?${query}` : "/fees");
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <FilterSelect label="Type" value={searchParams.get("type") ?? ""} options={typeOptions} onChange={(value) => changeFilter("type", value)} />
      <FilterSelect label="Method" value={searchParams.get("method") ?? ""} options={methodOptions} onChange={(value) => changeFilter("method", value)} />
      <FilterSelect label="Status" value={searchParams.get("active") ?? ""} options={activeOptions} onChange={(value) => changeFilter("active", value)} />
    </div>
  );
}
