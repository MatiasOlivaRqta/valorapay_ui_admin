import type { Metadata } from "next";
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
            {customer.deleted_at ? "Deactivated" : customer.active ? "Active" : "Pending"}
          </StatusPill>
        </div>
      </header>
      <div className="mt-8 w-full min-w-0 rounded-3xl border border-border bg-card p-4 sm:p-8">
        {customer.deleted_at && (
          <p role="status" className="mb-6 text-sm">This customer is deactivated.</p>
        )}
        <CustomerForm
          action={updateCustomerAction}
          readOnly={Boolean(customer.deleted_at)}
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
      </div>
    </>
  );
}

export default function EditCustomerPage({ params }: EditCustomerPageProps) {
  return (
    <div className="w-full min-w-0 max-w-lg">
      <Suspense fallback={<FormSkeleton />}>
        <CustomerEditor params={params} />
      </Suspense>
    </div>
  );
}
