import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CustomerPicker } from "@/components/CustomerPicker";
import { FeeFilters } from "@/components/FeeFilters";
import { CustomersHeader, HeaderSkeleton } from "../customers/CustomersHeader";
import { FeesList, type FeesListProps } from "./FeesList";
import { searchCustomersAction } from "./actions";

export const metadata: Metadata = {
  title: "Fees",
};

function TableSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 overflow-hidden rounded-md border border-border bg-card">
      <span role="status" className="sr-only">Loading...</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-14 border-b border-border bg-muted" />
        <div className="divide-y divide-border">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="grid grid-cols-3 gap-6 px-6 py-4 sm:grid-cols-6">
              {Array.from({ length: 6 }, (_, column) => (
                <div key={column} className="h-5 w-full max-w-32 rounded bg-muted" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FeesPage({ searchParams }: FeesListProps) {
  return (
    <div className="min-h-dvh bg-background">
      <Suspense fallback={<HeaderSkeleton />}>
        <CustomersHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-12 sm:py-16">
        <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">Fees</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-[44px] leading-tight font-semibold break-words">Fees</h1>
          <Link href="/fees/new" className="inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none">
            New fee
          </Link>
        </div>
        <div className="mt-8">
          <Suspense fallback={<div className="h-18" />}>
            <CustomerPicker searchAction={searchCustomersAction} />
          </Suspense>
        </div>
        <div className="mt-4">
          <Suspense fallback={<div className="h-39 sm:h-18" />}>
            <FeeFilters />
          </Suspense>
        </div>
        <Suspense fallback={<TableSkeleton />}>
          <FeesList searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
