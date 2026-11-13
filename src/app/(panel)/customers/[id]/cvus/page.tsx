import type { Metadata } from "next";
import { Suspense } from "react";
import { CvuFilters } from "@/components/CvuFilters";
import { CustomerCvusList, type CustomerCvusListProps } from "./CustomerCvusList";

export const metadata: Metadata = { title: "Customer CVUs" };

async function CustomerCvuFilters({ params }: Pick<CustomerCvusListProps, "params">) {
  const { id } = await params;
  return <CvuFilters customerId={id} />;
}

function TableSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 min-w-0 max-w-full overflow-hidden rounded-3xl border border-border bg-card">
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

export default function CustomerCvusPage({ params, searchParams }: CustomerCvusListProps) {
  return (
    <>
      <h1 className="mt-4 font-display text-4xl leading-tight font-semibold break-words sm:text-[44px]">Customer CVUs</h1>
      <Suspense fallback={<div className="mt-8 h-39 sm:h-18" />}>
        <CustomerCvuFilters params={params} />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <CustomerCvusList params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
