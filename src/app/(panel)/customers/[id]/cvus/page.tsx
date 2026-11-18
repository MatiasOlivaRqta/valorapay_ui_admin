import { PageHeader } from "@/components/PageHeader";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerCvusList, type CustomerCvusListProps } from "./CustomerCvusList";

export const metadata: Metadata = { title: "Customer CVUs" };

function TableSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
      <span role="status" className="sr-only">Loading</span>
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

export default function CustomerCvusPage({ params, searchParams }: CustomerCvusListProps) {
  return (
    <>
      <PageHeader title="Customer CVUs" />
      <Suspense fallback={<TableSkeleton />}>
        <CustomerCvusList params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
