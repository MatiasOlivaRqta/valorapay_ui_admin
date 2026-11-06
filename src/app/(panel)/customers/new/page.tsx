import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CustomerForm } from "@/components/CustomerForm";
import { CustomersHeader, HeaderSkeleton } from "../CustomersHeader";
import { createCustomerAction } from "./actions";

export const metadata: Metadata = {
  title: "New customer",
};

export default function NewCustomerPage() {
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
          New customer
        </h1>
        <div className="mt-8 max-w-md">
          <CustomerForm action={createCustomerAction} />
        </div>
        <Link
          href="/customers"
          className="mt-6 inline-block text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Back to customers
        </Link>
      </main>
    </div>
  );
}
