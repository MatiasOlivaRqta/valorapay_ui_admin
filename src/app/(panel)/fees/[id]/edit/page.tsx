import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { withAdminSession } from "@/app/requireAdminSession";
import { EditFeeForm } from "@/components/EditFeeForm";
import { DeactivateFeeForm } from "@/components/DeactivateFeeForm";
import { RemountOnHide } from "@/components/RemountOnHide";
import { ApiError } from "@/services/apiClient";
import { getFee } from "@/services/fees";
import { deactivateFeeAction, updateFeeAction } from "./actions";
import { searchActiveCustomersAction, searchCustomerActiveCvusAction } from "../../actions";

export const metadata: Metadata = {
  title: "Edit fee",
};

type EditFeePageProps = {
  params: Promise<{ id: string }>;
};

function FormSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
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

async function FeeEditor({ params }: EditFeePageProps) {
  const { id } = await params;
  const fee = await withAdminSession((token) => getFee(token, id)).catch((error: unknown) => {
    if (error instanceof ApiError && error.code === "FEE_NOT_FOUND") {
      notFound();
    }

    throw error;
  });

  if (!fee.active) {
    return (
      <p role="status" className="rounded-md border border-border bg-card px-4 py-3 text-sm">
        This fee is no longer active and can&apos;t be edited.
      </p>
    );
  }

  return (
    <RemountOnHide>
      <EditFeeForm
        fee={fee}
        action={updateFeeAction.bind(null, id)}
        searchAction={searchActiveCustomersAction}
        cvusAction={searchCustomerActiveCvusAction}
      />
      <DeactivateFeeForm action={deactivateFeeAction.bind(null, id)} />
    </RemountOnHide>
  );
}

export default function EditFeePage({ params }: EditFeePageProps) {
  return (
    <div className="min-h-dvh min-w-0 bg-background">
      <main className="mx-auto w-full min-w-0 max-w-lg px-4 py-8 sm:py-12">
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
        <div className="relative mt-8 w-full min-w-0 rounded-3xl border border-border bg-card p-4 sm:p-8">
          <h1 className="mb-2 pr-14 font-display text-4xl sm:text-[44px] leading-tight font-semibold break-words">
            Edit fee
          </h1>
          <Suspense fallback={<FormSkeleton />}>
            <FeeEditor params={params} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
