"use client";

import { cloneElement, useActionState, useState } from "react";
import type { AriaAttributes, ReactElement } from "react";

export type CustomerFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  saved?: boolean;
  notice?: string;
};

type CustomerFormProps = {
  action: (
    prevState: CustomerFormState,
    formData: FormData,
  ) => Promise<CustomerFormState>;
  initialValues?: Record<string, string>;
  hiddenFields?: Record<string, string>;
  submitLabel?: string;
  onSaved?: (state: CustomerFormState) => void;
};

const INITIAL_STATE: CustomerFormState = {};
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
        <p
          id={`${name}-error`}
          className="text-sm text-destructive"
          aria-live="polite"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function CustomerForm({ action, initialValues, hiddenFields, submitLabel, onSaved }: CustomerFormProps) {
  const [state, formAction, pending] = useActionState(async (prevState: CustomerFormState, formData: FormData) => {
    const nextState = await action(prevState, formData);
    if (nextState.saved) onSaved?.(nextState);
    return nextState;
  }, INITIAL_STATE);
  const [type, setType] = useState(initialValues?.type ?? "C");
  const values = state.values ?? initialValues;

  return (
    <form action={formAction} className="space-y-6">
      {Object.entries(hiddenFields ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Field label="Type" name="type" errors={state.fieldErrors?.type}>
        <select
          key={pending ? "pending" : "idle"}
          id="type"
          name="type"
          defaultValue={type}
          onChange={(event) => setType(event.target.value)}
          className={INPUT_CLASS_NAME}
        >
          <option value="C">Client</option>
          <option value="B">Business</option>
        </select>
      </Field>

      <Field label="Email" name="email" errors={state.fieldErrors?.email}>
        <input
          key={values?.email}
          defaultValue={values?.email}
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={INPUT_CLASS_NAME}
        />
      </Field>

      {type === "C" ? (
        <>
          <Field label="First name" name="first_name" errors={state.fieldErrors?.first_name}>
            <input
              key={values?.first_name}
              defaultValue={values?.first_name}
              id="first_name"
              name="first_name"
              type="text"
              required
              className={INPUT_CLASS_NAME}
            />
          </Field>

          <Field label="Last name" name="last_name" errors={state.fieldErrors?.last_name}>
            <input
              key={values?.last_name}
              defaultValue={values?.last_name}
              id="last_name"
              name="last_name"
              type="text"
              required
              className={INPUT_CLASS_NAME}
            />
          </Field>

          <Field label="Date of birth" name="dob" errors={state.fieldErrors?.dob}>
            <input
              key={values?.dob}
              defaultValue={values?.dob}
              id="dob"
              name="dob"
              type="date"
              ref={(input) => {
                if (!input) return;
                const today = new Date();
                const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
                const year = maxDate.getFullYear();
                const month = String(maxDate.getMonth() + 1).padStart(2, "0");
                const day = String(maxDate.getDate()).padStart(2, "0");
                input.max = `${year}-${month}-${day}`;
              }}
              required
              className={INPUT_CLASS_NAME}
            />
          </Field>

          <Field label="Gender" name="gender" errors={state.fieldErrors?.gender}>
            <select
              key={values?.gender}
              defaultValue={values?.gender}
              id="gender"
              name="gender"
              required
              className={INPUT_CLASS_NAME}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="not_specified">Not specified</option>
            </select>
          </Field>

          <Field label="Politically exposed person" name="is_pep" errors={state.fieldErrors?.is_pep}>
            <input
              key={values?.is_pep}
              defaultChecked={values?.is_pep === "on"}
              id="is_pep"
              name="is_pep"
              type="checkbox"
            />
          </Field>
        </>
      ) : (
        <Field label="Nick" name="nick" errors={state.fieldErrors?.nick}>
          <input
            key={values?.nick}
            defaultValue={values?.nick}
            id="nick"
            name="nick"
            type="text"
            required
            className={INPUT_CLASS_NAME}
          />
        </Field>
      )}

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
        {pending ? (submitLabel ? "Saving…" : "Creating customer…") : (submitLabel ?? "Create customer")}
      </button>
    </form>
  );
}
