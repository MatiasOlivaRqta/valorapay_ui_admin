import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerFeesList, type CustomerFeesListProps } from "./CustomerFeesList";

export const metadata: Metadata = { title: "Customer fees" };

function TableSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
      <span role="status" className="sr-only">Loading...</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-14 border-b border-border bg-muted" />
        <div className="divide-y divide-border">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="grid grid-cols-4 gap-6 px-6 py-4 sm:grid-cols-8">
              {Array.from({ length: 8 }, (_, column) => (
                <div key={column} className="h-5 w-full max-w-32 rounded bg-muted" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CustomerFeesPage({ params, searchParams }: CustomerFeesListProps) {
  return (
    <>
      <h1 className="mt-4 font-display text-4xl leading-tight font-semibold break-words sm:text-[44px]">Customer fees</h1>
      <Suspense fallback={<TableSkeleton />}>
        <CustomerFeesList params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
