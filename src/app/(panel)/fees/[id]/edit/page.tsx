import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { withAdminSession } from "@/app/requireAdminSession";
import { EditFeeForm } from "@/components/EditFeeForm";
import { DeactivateFeeForm } from "@/components/DeactivateFeeForm";
import { ApiError } from "@/services/apiClient";
import { getFee } from "@/services/fees";
import { CustomersHeader, HeaderSkeleton } from "../../../customers/CustomersHeader";
import { deactivateFeeAction, updateFeeAction } from "./actions";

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
            <div className="h-11 rounded-md bg-muted" />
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
    <>
      <EditFeeForm fee={fee} action={updateFeeAction.bind(null, id)} />
      <DeactivateFeeForm action={deactivateFeeAction.bind(null, id)} />
    </>
  );
}

export default function EditFeePage({ params }: EditFeePageProps) {
  return (
    <div className="min-h-dvh bg-background">
      <Suspense fallback={<HeaderSkeleton />}>
        <CustomersHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-12 sm:py-16">
        <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">Fees</p>
        <h1 className="mt-4 font-display text-[44px] leading-tight font-semibold break-words">
          Edit fee
        </h1>
        <div className="mt-8 max-w-md">
          <Suspense fallback={<FormSkeleton />}>
            <FeeEditor params={params} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
