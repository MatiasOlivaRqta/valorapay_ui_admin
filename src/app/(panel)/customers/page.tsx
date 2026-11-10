import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CustomerFilters } from "@/components/CustomerFilters";
import { CustomerSearch } from "@/components/CustomerSearch";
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
    email?: string | string[];
  }>;
};

async function PendingLinkNotice({ searchParams }: CustomersPageProps) {
  const { link, email } = await searchParams;

  if (link !== "pending" && email !== "changed") return null;

  return (
    <p role="status" className="mt-6 rounded-3xl border border-border bg-card px-4 py-3 text-sm">
      {email === "changed" ? "A confirmation link was sent to the new email." : "The customer was created, but the verification link is pending."}
    </p>
  );
}

function TableSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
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
    <div className="min-h-dvh min-w-0 bg-background">
      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">
          Customers
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-4xl sm:text-[44px] leading-tight font-semibold break-words">
            Customers
          </h1>
          <Link
            href="/customers/new"
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
          >
            New customer
          </Link>
        </div>
        <Suspense fallback={null}>
          <PendingLinkNotice searchParams={searchParams} />
        </Suspense>
        <div className="mt-8 min-w-0 [&_input[type=search]]:min-h-11 [&_input[type=search]]:min-w-0 [&_input[type=search]]:rounded-full [&_input[type=search]]:bg-muted [&_input[type=search]]:px-4 [&_input[type=search]]:focus-visible:ring-primary">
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
