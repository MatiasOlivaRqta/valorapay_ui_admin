import type { Metadata } from "next";
import { Suspense } from "react";
import { withAdminSession } from "@/app/requireAdminSession";
import { CustomerFilters } from "@/components/CustomerFilters";
import { CustomerSearch } from "@/components/CustomerSearch";
import { PanelHeader } from "@/components/PanelHeader";
import { getCurrentAdmin } from "@/services/auth";
import { logOutAction } from "../actions";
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
  }>;
};

async function CustomersHeader() {
  const admin = await withAdminSession(getCurrentAdmin);

  return <PanelHeader email={admin.email} logOutAction={logOutAction} />;
}

function HeaderSkeleton() {
  return (
    <div aria-busy="true" className="border-b border-border bg-card">
      <span role="status" className="sr-only">Loading...</span>
      <div aria-hidden="true" className="mx-auto flex min-h-24 w-full max-w-6xl items-center justify-between gap-6 px-6 py-5 motion-safe:animate-pulse sm:px-12">
        <div className="shrink-0 space-y-2">
          <div className="h-8 w-28 rounded bg-muted" />
          <div className="h-4 w-32 rounded bg-muted" />
        </div>
        <div className="h-5 w-40 min-w-0 rounded bg-muted" />
      </div>
    </div>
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
        <h1 className="mt-4 font-display text-[44px] leading-tight font-semibold break-words">
          Customers
        </h1>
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
