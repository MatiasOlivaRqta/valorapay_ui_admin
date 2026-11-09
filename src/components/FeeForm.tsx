"use client";

import { cloneElement, useActionState, useState } from "react";
import type { AriaAttributes, ReactElement } from "react";
import { CustomerSearchBox } from "./CustomerSearchBox";
import type { CustomerMatch } from "./CustomerSearchBox";

export type FeeFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  saved?: boolean;
};

type FeeFormProps = {
  action: (prevState: FeeFormState, formData: FormData) => Promise<FeeFormState>;
  searchAction: (text: string) => Promise<CustomerMatch[]>;
};

const INITIAL_STATE: FeeFormState = {};
const INPUT_CLASS_NAME =
  "h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive";

function Field({
  label,
  name,
  errors,
  children,
}: {
  label: string;
  name: string;
  errors?: string[];
  children: ReactElement<AriaAttributes>;
}) {
  const error = errors?.join(" ");

  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium tracking-wide">
        {label}
      </label>
      {cloneElement(children, {
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? `${name}-error` : undefined,
      })}
      {error && (
        <p id={`${name}-error`} className="text-sm text-destructive" aria-live="polite">
          {error}
        </p>
      )}
    </div>
  );
}

export function FeeForm({ action, searchAction }: FeeFormProps) {
  const [formKey, setFormKey] = useState(0);
  const [customer, setCustomer] = useState<CustomerMatch | null>(null);
  const [state, formAction, pending] = useActionState(
    async (prevState: FeeFormState, formData: FormData) => {
      const nextState = await action(prevState, formData);
      if (nextState.saved) {
        setFormKey((key) => key + 1);
        setCustomer(null);
      } else if (nextState.values) {
        const { customer_id, customer_email } = nextState.values;
        setCustomer(customer_id ? { id: customer_id, email: customer_email ?? "" } : null);
      }
      return nextState;
    },
    INITIAL_STATE,
  );
  const values = state.values;

  return (
    <form key={formKey} action={formAction} className="space-y-6">
      <div className="space-y-2">
        <CustomerSearchBox searchAction={searchAction} value={customer} onSelect={setCustomer} />
        <input type="hidden" name="customer_id" value={customer?.id ?? ""} />
        <input type="hidden" name="customer_email" value={customer?.email ?? ""} />
        {state.fieldErrors?.customer_id && (
          <p id="customer_id-error" className="text-sm text-destructive" aria-live="polite">
            {state.fieldErrors.customer_id.join(" ")}
          </p>
        )}
      </div>

      <Field label="Type" name="type" errors={state.fieldErrors?.type}>
        <select
          key={values?.type}
          id="type"
          name="type"
          defaultValue={values?.type ?? "DEP"}
          className={INPUT_CLASS_NAME}
        >
          <option value="DEP">Deposit</option>
          <option value="WDW">Withdrawal</option>
        </select>
      </Field>

      <Field label="Method" name="method" errors={state.fieldErrors?.method}>
        <select
          key={values?.method}
          id="method"
          name="method"
          defaultValue={values?.method ?? "cvu"}
          className={INPUT_CLASS_NAME}
        >
          <option value="cvu">CVU</option>
          <option value="card">Card</option>
          <option value="qr">QR</option>
        </select>
      </Field>

      <Field label="Percentage (%)" name="fee_percentage" errors={state.fieldErrors?.fee_percentage}>
        <input
          key={values?.fee_percentage}
          id="fee_percentage"
          name="fee_percentage"
          type="text"
          inputMode="decimal"
          defaultValue={values?.fee_percentage ?? "0"}
          required
          className={INPUT_CLASS_NAME}
        />
      </Field>

      <Field label="Fixed amount ($)" name="fee_fix" errors={state.fieldErrors?.fee_fix}>
        <input
          key={values?.fee_fix}
          id="fee_fix"
          name="fee_fix"
          type="text"
          inputMode="decimal"
          defaultValue={values?.fee_fix ?? "0"}
          required
          className={INPUT_CLASS_NAME}
        />
      </Field>

      {state.formError && (
        <p
          role="alert"
          className="rounded-md border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError}
        </p>
      )}

      {state.saved && <p role="status" className="text-sm">Fee created.</p>}

      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="h-11 w-full cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait motion-reduce:transition-none"
      >
        Create fee
      </button>
    </form>
  );
}
