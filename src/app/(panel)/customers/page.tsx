import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CustomerFilters } from "@/components/CustomerFilters";
import { CustomerSearch } from "@/components/CustomerSearch";
import { CustomersHeader, HeaderSkeleton } from "./CustomersHeader";
import { CustomersList } from "./CustomersList";

export const metadata: Metadata = {
  title: "Customers",
};

type CustomersPageProps = {
  searchParams: Promise<{
    page?: string | string[];
    search?: string | string[];
    deleted?: string | string[];
    transfer?: string | string[];
    active?: string | string[];
    link?: string | string[];
  }>;
};

async function PendingLinkNotice({ searchParams }: CustomersPageProps) {
  const { link } = await searchParams;

  if (link !== "pending") return null;

  return (
    <p role="status" className="mt-6 rounded-md border border-border bg-card px-4 py-3 text-sm">
      The customer was created, but the verification link is pending.
    </p>
  );
}

function TableSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 overflow-hidden rounded-md border border-border bg-card">
      <span role="status" className="sr-only">Loading...</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="border-b border-border px-6 py-4">
          <div className="h-5 w-28 rounded bg-muted" />
        </div>
        <div className="h-14 border-b border-border bg-muted" />
        <div className="divide-y divide-border">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="grid grid-cols-3 gap-6 px-6 py-4">
              <div className="h-5 w-full max-w-32 rounded bg-muted" />
              <div className="h-5 w-full max-w-48 rounded bg-muted" />
              <div className="h-5 w-full max-w-16 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage({ searchParams }: CustomersPageProps) {
  return (
    <div className="min-h-dvh bg-background">
      <Suspense fallback={<HeaderSkeleton />}>
        <CustomersHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-12 sm:py-16">
        <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">
          Customers
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-[44px] leading-tight font-semibold break-words">
            Customers
          </h1>
          <Link
            href="/customers/new"
            className="inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          >
            New customer
          </Link>
        </div>
        <Suspense fallback={null}>
          <PendingLinkNotice searchParams={searchParams} />
        </Suspense>
        <div className="mt-8">
          <Suspense fallback={<div className="h-11" />}>
            <CustomerSearch />
          </Suspense>
        </div>
        <div className="mt-4">
          <Suspense fallback={<div className="h-39 sm:h-18" />}>
            <CustomerFilters />
          </Suspense>
        </div>
        <Suspense fallback={<TableSkeleton />}>
          <CustomersList searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
