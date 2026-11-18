"use client";

import { useActionState, useState } from "react";
import { TextInput } from "./TextInput";
import { SelectInput } from "./SelectInput";
import { SegmentedControl } from "./SegmentedControl";
import { PrimaryButton } from "./PrimaryButton";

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
  readOnly?: boolean;
  onSaved?: (state: CustomerFormState) => void;
};

const INITIAL_STATE: CustomerFormState = {};

export function CustomerForm({ action, initialValues, hiddenFields, submitLabel, readOnly = false, onSaved }: CustomerFormProps) {
  const [state, formAction, pending] = useActionState(async (prevState: CustomerFormState, formData: FormData) => {
    const nextState = await action(prevState, formData);
    if (nextState.saved) onSaved?.(nextState);
    return nextState;
  }, INITIAL_STATE);
  const [type, setType] = useState(initialValues?.type ?? "C");
  const values = state.values ?? initialValues;

  return (
    <form action={formAction} className="min-w-0 space-y-6">
      {Object.entries(hiddenFields ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <fieldset disabled={readOnly} className="min-w-0 space-y-6">
        <SegmentedControl
          label="Type"
          error={state.fieldErrors?.type?.join(" ")}
          id="type"
          name="type"
          defaultValue={type}
          onChange={(event) => setType(event.target.value)}
          options={[
            { value: "C", label: "Client" },
            { value: "B", label: "Business" },
          ]}
        />

        <section className="min-w-0 space-y-4" aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Contact</h2>
          <TextInput
            label="Email"
            error={state.fieldErrors?.email?.join(" ")}
            key={values?.email}
            defaultValue={values?.email}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
          <p className="text-sm text-muted-foreground">We send the verification email here.</p>
        </section>

        {type === "C" ? (
          <>
            <section className="min-w-0 space-y-4" aria-labelledby="personal-heading">
              <h2 id="personal-heading" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Personal data</h2>
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                <TextInput
                  label="First name"
                  error={state.fieldErrors?.first_name?.join(" ")}
                  key={values?.first_name}
                  defaultValue={values?.first_name}
                  id="first_name"
                  name="first_name"
                  type="text"
                  required
                />

                <TextInput
                  label="Last name"
                  error={state.fieldErrors?.last_name?.join(" ")}
                  key={values?.last_name}
                  defaultValue={values?.last_name}
                  id="last_name"
                  name="last_name"
                  type="text"
                  required
                />
              </div>
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                <TextInput
                  label="Date of birth"
                  error={state.fieldErrors?.dob?.join(" ")}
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
                />

                <SelectInput
                  label="Gender"
                  error={state.fieldErrors?.gender?.join(" ")}
                  key={values?.gender}
                  defaultValue={values?.gender}
                  id="gender"
                  name="gender"
                  required
                  options={[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                    { value: "other", label: "Other" },
                    { value: "not_specified", label: "Not specified" },
                  ]}
                />
              </div>
            </section>
            <section className="min-w-0 space-y-4" aria-labelledby="compliance-heading">
              <h2 id="compliance-heading" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Compliance</h2>
              <div className="min-w-0 space-y-2">
                <label htmlFor="is_pep" className="flex min-h-11 items-center gap-3 text-sm font-medium text-foreground">
                  <input
                    key={values?.is_pep}
                    defaultChecked={values?.is_pep === "on"}
                    id="is_pep"
                    name="is_pep"
                    type="checkbox"
                    role="switch"
                    aria-invalid={Boolean(state.fieldErrors?.is_pep?.join(" "))}
                    aria-describedby={state.fieldErrors?.is_pep?.join(" ") ? "is_pep-help is_pep-error" : "is_pep-help"}
                    className="relative h-11 w-16 shrink-0 cursor-pointer appearance-none rounded-full border border-border bg-muted before:absolute before:top-1 before:left-1 before:size-[34px] before:rounded-full before:bg-muted-foreground checked:bg-primary checked:before:translate-x-5 checked:before:bg-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  />
                  Politically exposed person
                </label>
                <p id="is_pep-help" className="text-sm text-muted-foreground">Holds or held a public office, or is a close relative of someone who does.</p>
                {state.fieldErrors?.is_pep?.join(" ") && (
                  <p id="is_pep-error" aria-live="polite" className="text-sm text-destructive">
                    {state.fieldErrors.is_pep.join(" ")}
                  </p>
                )}
              </div>
            </section>
          </>
        ) : (
          <section className="min-w-0 space-y-4" aria-labelledby="business-heading">
            <h2 id="business-heading" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Business data</h2>
            <TextInput
              label="Nick"
              placeholder="How the business shows in the panel"
              error={state.fieldErrors?.nick?.join(" ")}
              key={values?.nick}
              defaultValue={values?.nick}
              id="nick"
              name="nick"
              type="text"
              required
            />
          </section>
        )}
      </fieldset>

      {state.formError && (
        <p
          role="alert"
          className="rounded-2xl border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.formError}
        </p>
      )}

      {!readOnly && (
        <PrimaryButton
          type="submit"
          pending={pending}
          pendingLabel={submitLabel ? "Saving…" : "Creating customer…"}
        >
          {submitLabel ?? "Create customer"}
        </PrimaryButton>
      )}
    </form>
  );
}
