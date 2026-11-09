"use client";

import { cloneElement, useActionState } from "react";
import type { AriaAttributes, ReactElement } from "react";
import type { paths } from "@/types/api";

export type EditFeeFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

type Fee = paths["/admin/fees"]["get"]["responses"][200]["content"]["application/json"]["data"][number];
type EditFeeFormProps = {
  fee: Pick<Fee, "id" | "type" | "method" | "customer_email" | "fee_percentage" | "fee_fix">;
  action: (prevState: EditFeeFormState, formData: FormData) => Promise<EditFeeFormState>;
};

const INITIAL_STATE: EditFeeFormState = {};
const INPUT_CLASS_NAME =
  "h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive";
const typeLabels = { DEP: "Deposit", WDW: "Withdrawal" };
const methodLabels = { cvu: "CVU", card: "Card", qr: "QR" };

function formatDecimal(value: number): string {
  return `${Math.trunc(value / 100)}.${String(value % 100).padStart(2, "0")}`;
}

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

export function EditFeeForm({ fee, action }: EditFeeFormProps) {
  return (
    <EditFeeFormBody
      key={`${fee.id}-${fee.fee_percentage}-${fee.fee_fix}`}
      fee={fee}
      action={action}
    />
  );
}

function EditFeeFormBody({ fee, action }: EditFeeFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);
  const values = state.values;

  return (
    <form action={formAction} className="space-y-6">
      <dl className="space-y-4 text-sm">
        <div className="space-y-2">
          <dt className="font-medium tracking-wide">Type</dt>
          <dd>{typeLabels[fee.type]}</dd>
        </div>
        <div className="space-y-2">
          <dt className="font-medium tracking-wide">Method</dt>
          <dd>{methodLabels[fee.method]}</dd>
        </div>
        <div className="space-y-2">
          <dt className="font-medium tracking-wide">Customer</dt>
          <dd className="break-words">{fee.customer_email ?? "Default"}</dd>
        </div>
      </dl>

      <Field label="Percentage (%)" name="fee_percentage" errors={state.fieldErrors?.fee_percentage}>
        <input
          key={values?.fee_percentage}
          id="fee_percentage"
          name="fee_percentage"
          type="text"
          inputMode="decimal"
          defaultValue={values?.fee_percentage ?? formatDecimal(fee.fee_percentage)}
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
          defaultValue={values?.fee_fix ?? formatDecimal(fee.fee_fix)}
          required
          className={INPUT_CLASS_NAME}
        />
      </Field>

      <Field label="Authenticator code" name="code" errors={state.fieldErrors?.code}>
        <input
          key={values?.code}
          id="code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          defaultValue={values?.code ?? ""}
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

      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="h-11 w-full cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait motion-reduce:transition-none"
      >
        Save changes
      </button>
    </form>
  );
}
