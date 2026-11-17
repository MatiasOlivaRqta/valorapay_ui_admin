"use client";

import { useActionState, useEffect, useState } from "react";
import { FeeAmountInput } from "./FeeAmountInput";
import { PrimaryButton } from "./PrimaryButton";
import { FeeTargetFields } from "./FeeTargetFields";
import type { FeeTargetFieldsProps } from "./FeeTargetFields";

export type FeeFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  saved?: boolean;
};

type FeeFormProps = {
  action: (prevState: FeeFormState, formData: FormData) => Promise<FeeFormState>;
  searchAction: FeeTargetFieldsProps["searchAction"];
  cvusAction: FeeTargetFieldsProps["cvusAction"];
};

const INITIAL_STATE: FeeFormState = {};

export function FeeForm({ action, searchAction, cvusAction }: FeeFormProps) {
  const [formKey, setFormKey] = useState(0);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => () => setShowSaved(false), []);

  const [state, formAction, pending] = useActionState(
    async (prevState: FeeFormState, formData: FormData) => {
      const nextState = await action(prevState, formData);
      setShowSaved(Boolean(nextState.saved));
      if (nextState.saved) {
        setFormKey((key) => key + 1);
      }
      return nextState;
    },
    INITIAL_STATE,
  );
  const values = state.values;

  return (
    <form key={formKey} action={formAction} className="min-w-0 space-y-6">
      {state.saved && showSaved && (
        <p role="status" className="flex items-center gap-2 rounded-2xl bg-success/15 px-4 py-3 text-sm text-success">
          <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="m8 12 3 3 5-6" />
          </svg>
          Fee created.
        </p>
      )}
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
