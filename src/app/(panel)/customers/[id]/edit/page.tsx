import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { withAdminSession } from "@/app/requireAdminSession";
import { CustomerForm } from "@/components/CustomerForm";
import { StatusPill } from "@/components/StatusPill";
import { ApiError } from "@/services/apiClient";
import { getCustomer } from "@/services/customers";
import { updateCustomerAction } from "./actions";

export const metadata: Metadata = { title: "Edit customer" };

type EditCustomerPageProps = {
  params: Promise<{ id: string }>;
};

function FormSkeleton() {
  return (
    <div aria-busy="true" className="mt-8 space-y-6 rounded-3xl border border-border bg-card p-4 sm:p-8">
      <span role="status" className="sr-only">Loading...</span>
      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="space-y-2">
            <div className="h-5 w-28 rounded bg-muted" />
            <div className="h-11 rounded-full bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function CustomerEditor({ params }: EditCustomerPageProps) {
  const { id } = await params;
  const customer = await withAdminSession((token) => getCustomer(token, id)).catch((error: unknown) => {
    unstable_rethrow(error);
    return error instanceof ApiError && error.code === "CUSTOMER_NOT_FOUND" ? "not-found" as const : null;
  });

  if (customer === "not-found") {
    return <h1 className="mt-4 font-display text-3xl font-semibold">Customer not found</h1>;
  }

  if (!customer) {
    return <p role="alert" className="mt-8 rounded-3xl border border-border bg-card px-4 py-3 text-sm">The customer could not be loaded. Please try again.</p>;
  }

  return (
    <>
      <header className="mt-4 flex min-w-0 items-center gap-4">
        <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/15 text-lg font-semibold text-primary">
          {customer.type === "B"
            ? customer.nick?.slice(0, 2).toUpperCase()
            : `${customer.first_name?.charAt(0) ?? ""}${customer.last_name?.charAt(0) ?? ""}`.toUpperCase()}
        </span>
        <div className="min-w-0 space-y-2">
          <h1 className="font-display text-4xl leading-tight font-semibold break-words sm:text-[44px]">Edit customer</h1>
          <p className="text-sm break-words text-muted-foreground">{customer.email}</p>
          <StatusPill tone={customer.deleted_at ? "destructive" : customer.active ? "success" : "neutral"}>
            {customer.deleted_at ? "Deleted" : customer.active ? "Active" : "Inactive"}
          </StatusPill>
        </div>
      </header>
      <div className="mt-8 w-full min-w-0 rounded-3xl border border-border bg-card p-4 sm:p-8">
        {customer.deleted_at ? (
          <p role="status" className="text-sm">This customer is deactivated.</p>
        ) : (
          <CustomerForm
            action={updateCustomerAction}
            initialValues={{
              type: customer.type,
              email: customer.email,
              nick: customer.nick ?? "",
              first_name: customer.first_name ?? "",
              last_name: customer.last_name ?? "",
              dob: customer.dob ?? "",
              gender: customer.gender ?? "",
              is_pep: customer.is_pep ? "on" : "",
            }}
            hiddenFields={{ customer_id: customer.id }}
            submitLabel="Save changes"
          />
        )}
      </div>
    </>
  );
}

export default function EditCustomerPage({ params }: EditCustomerPageProps) {
  return (
    <div className="min-h-dvh min-w-0 bg-background">
      <main className="mx-auto w-full min-w-0 max-w-lg px-4 py-8 sm:py-12">
        <Link href="/customers" className="-ml-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none">
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          Back to customers
        </Link>
        <Suspense fallback={<FormSkeleton />}>
          <CustomerEditor params={params} />
        </Suspense>
      </main>
    </div>
  );
}
