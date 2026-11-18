import type { Metadata } from "next";
import Link from "next/link";
import { FeeForm } from "@/components/FeeForm";
import { RemountOnHide } from "@/components/RemountOnHide";
import { createFeeAction } from "./actions";
import { searchCustomerActiveCvusAction, searchActiveCustomersAction } from "../actions";

export const metadata: Metadata = {
  title: "New fee",
};

export default function NewFeePage() {
  return (
    <div className="min-h-dvh min-w-0 bg-background">
      <main className="mx-auto w-full min-w-0 max-w-3xl px-4 py-8 sm:py-12">
        <Link
          href="/fees"
          className="-ml-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
        >
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          Back to fees
        </Link>
        <h1 className="mt-4 font-display text-4xl sm:text-[44px] leading-tight font-semibold break-words">
          New fee
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Configure transaction commission rules for deposits or withdrawals.</p>
        <div className="mt-8 w-full min-w-0 rounded-3xl border border-border bg-card p-4 sm:p-8">
          <RemountOnHide>
            <FeeForm action={createFeeAction} searchAction={searchActiveCustomersAction} cvusAction={searchCustomerActiveCvusAction} />
          </RemountOnHide>
        </div>
      </main>
    </div>
  );
}
