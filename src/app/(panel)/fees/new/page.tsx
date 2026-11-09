import type { Metadata } from "next";
import { Suspense } from "react";
import { FeeForm } from "@/components/FeeForm";
import { CustomersHeader, HeaderSkeleton } from "../../customers/CustomersHeader";
import { createFeeAction } from "./actions";
import { searchActiveCustomersAction } from "../actions";

export const metadata: Metadata = {
  title: "New fee",
};

export default function NewFeePage() {
  return (
    <div className="min-h-dvh bg-background">
      <Suspense fallback={<HeaderSkeleton />}>
        <CustomersHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-12 sm:py-16">
        <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">
          Fees
        </p>
        <h1 className="mt-4 font-display text-[44px] leading-tight font-semibold break-words">
          New fee
        </h1>
        <div className="mt-8 max-w-md">
          <FeeForm action={createFeeAction} searchAction={searchActiveCustomersAction} />
        </div>
      </main>
    </div>
  );
}
