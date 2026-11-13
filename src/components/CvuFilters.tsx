"use client";

import { useSearchParams } from "next/navigation";
import { FilterSelect } from "./FilterSelect";
import { ListSearch } from "./ListSearch";
import { useListNavigation } from "./customerListNavigation";

const activeOptions = [
  { value: "", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export function CvuFilters({ customerId }: { customerId: string }) {
  const navigate = useListNavigation(`/customers/${customerId}/cvus`, [
    { name: "search", default: "" },
    { name: "active", default: "" },
  ]);
  const searchParams = useSearchParams();
  const urlActive = searchParams.get("active");
  const active = urlActive === "true" || urlActive === "false" ? urlActive : "";

  return (
    <div className="mt-8 min-w-0">
      <div className="[&_input[type=search]]:min-h-11 [&_input[type=search]]:min-w-0 [&_input[type=search]]:rounded-full [&_input[type=search]]:bg-muted [&_input[type=search]]:px-4 [&_input[type=search]]:focus-visible:ring-primary">
        <ListSearch label="Search CVUs" navigate={navigate} />
      </div>
      <div className="mt-4 flex min-w-0 flex-col gap-4 rounded-3xl border border-border bg-card p-4 sm:flex-row sm:p-6">
        <FilterSelect label="Status" value={active} options={activeOptions} onChange={(value) => navigate({ active: value })} />
      </div>
    </div>
  );
}
