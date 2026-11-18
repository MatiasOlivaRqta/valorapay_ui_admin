"use client";

import { useActionState } from "react";
import { FeeAmountInput } from "./FeeAmountInput";
import { PrimaryButton } from "./PrimaryButton";
import { FeeTargetFields } from "./FeeTargetFields";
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
      <FeeTargetFields
        initialValues={values}
        fieldErrors={state.fieldErrors}
        searchAction={searchAction}
        cvusAction={cvusAction}
      />

      <div className="grid grid-cols-2 gap-4">
        {[
          { name: "fee_percentage", label: "Percentage (%)", symbol: "%" },
          { name: "fee_fix", label: "Fixed amount ($)", symbol: "$" },
        ].map(({ name, label, symbol }) => (
          <div key={name} className="relative min-w-0">
            <FeeAmountInput
              kind={name === "fee_percentage" ? "percentage" : "fixed"}
              label={label}
              error={state.fieldErrors?.[name]?.join(" ")}
              key={values?.[name]}
              id={name}
              name={name}
              type="text"
              inputMode="decimal"
              defaultValue={values?.[name] ?? "0"}
              className="h-14 pr-10 text-2xl"
              required
            />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-7 flex h-14 items-center text-xl text-muted-foreground">
              {symbol}
            </span>
          </div>
        ))}
      </div>

      {state.formError && (
        <p
          role="alert"
          className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError}
        </p>
      )}

      <PrimaryButton type="submit" pending={pending} pendingLabel="Create fee">
        Create fee
      </PrimaryButton>
    </form>
  );
}
