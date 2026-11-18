"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FeeFormFields } from "./FeeFormFields";
import { PrimaryButton } from "./PrimaryButton";
import type { FeeTargetFieldsProps } from "./FeeTargetFields";

export type FeeFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

type FeeFormProps = {
  action: (prevState: FeeFormState, formData: FormData) => Promise<FeeFormState>;
  searchAction: FeeTargetFieldsProps["searchAction"];
  cvusAction: FeeTargetFieldsProps["cvusAction"];
};

const INITIAL_STATE: FeeFormState = {};

export function FeeForm({ action, searchAction, cvusAction }: FeeFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    INITIAL_STATE,
  );
  const values = state.values;

  return (
    <form action={formAction} className="min-w-0 space-y-6">
      <FeeFormFields
        initialValues={values}
        fieldErrors={state.fieldErrors}
        searchAction={searchAction}
        cvusAction={cvusAction}
        percentageDefaultValue={values?.fee_percentage ?? "0"}
        percentageKey={values?.fee_percentage}
        fixedDefaultValue={values?.fee_fix ?? "0"}
        fixedKey={values?.fee_fix}
      />

      {state.formError && (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Link href="/fees" className="inline-flex min-h-11 items-center justify-center rounded-full bg-muted px-4 py-3 text-sm font-semibold text-foreground hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card">
          Cancel
        </Link>
        <PrimaryButton type="submit" pending={pending} className="w-auto!" pendingLabel="Create fee">
          Create fee
        </PrimaryButton>
      </div>
    </form>
  );
}
