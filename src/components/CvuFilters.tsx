"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ListSearch } from "./ListSearch";
import { useListNavigation } from "./customerListNavigation";

const activeOptions = [
  { value: "", label: "All" },
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

export function CvuFilters({ customerId, children }: { customerId: string; children?: ReactNode }) {
  const navigate = useListNavigation(`/customers/${customerId}/cvus`, [
    { name: "search", default: "" },
    { name: "active", default: "" },
  ]);
  const searchParams = useSearchParams();
  const urlActive = searchParams.get("active");
  const active = urlActive === "true" || urlActive === "false" ? urlActive : "";

  return (
    <div className="mt-5 flex min-w-0 flex-wrap items-center gap-3">
      <div className="relative min-w-0 flex-1 basis-80">
        <svg aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <ListSearch
          label="Search CVUs"
          navigate={navigate}
          placeholder="Search by CVU or alias"
          className="min-h-11 w-full min-w-0 rounded-full border border-border bg-muted pr-4 pl-11 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
      </div>
      <div role="group" aria-label="Status" className="flex min-h-11 shrink-0 gap-1 rounded-full border border-border bg-muted p-1">
        {activeOptions.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={active === value}
            onClick={() => navigate({ active: value })}
            className="min-h-9 cursor-pointer rounded-full px-3.5 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-pressed:bg-card aria-pressed:font-semibold aria-pressed:text-foreground"
          >
            {label}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
