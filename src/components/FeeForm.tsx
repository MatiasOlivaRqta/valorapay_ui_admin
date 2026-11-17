"use client";

import { useActionState, useEffect, useState } from "react";
import { SegmentedControl } from "./SegmentedControl";
import { FeeAmountInput } from "./FeeAmountInput";
import { SelectInput } from "./SelectInput";
import { PrimaryButton } from "./PrimaryButton";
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
  cvusAction: (customerId: string) => Promise<{ id: string; cvu: string }[]>;
};

const INITIAL_STATE: FeeFormState = {};

export function FeeForm({ action, searchAction, cvusAction }: FeeFormProps) {
  const [formKey, setFormKey] = useState(0);
  const [customer, setCustomer] = useState<CustomerMatch | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [cvuId, setCvuId] = useState("");
  const [accountRequest, setAccountRequest] = useState(0);
  const [accounts, setAccounts] = useState<{
    customerId: string;
    items: { id: string; cvu: string }[];
    error: boolean;
  } | null>(null);
  const customerId = customer?.id ?? "";
  const customerAccounts = accounts?.customerId === customerId ? accounts : null;

  useEffect(() => {
    if (!customerId) return;
    let cancelled = false;
    cvusAction(customerId).then(
      (items) => {
        if (!cancelled) setAccounts({ customerId, items, error: false });
      },
      () => {
        if (!cancelled) setAccounts({ customerId, items: [], error: true });
      },
    );
    return () => { cancelled = true; };
  }, [customerId, cvusAction, accountRequest]);

  function selectCustomer(nextCustomer: CustomerMatch | null): void {
    setCustomer(nextCustomer);
    setCvuId("");
    setAccounts(null);
    setAccountRequest((request) => request + 1);
  }

  useEffect(() => () => setShowSaved(false), []);

  const [state, formAction, pending] = useActionState(
    async (prevState: FeeFormState, formData: FormData) => {
      const nextState = await action(prevState, formData);
      setShowSaved(Boolean(nextState.saved));
      if (nextState.saved) {
        setFormKey((key) => key + 1);
        setCustomer(null);
        setCvuId("");
        setAccounts(null);
      } else if (nextState.values) {
        const { customer_id, customer_email } = nextState.values;
        setCustomer(customer_id ? { id: customer_id, email: customer_email ?? "" } : null);
        setCvuId(nextState.values.cvu_id ?? "");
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
      <div className="space-y-2">
        <div className="relative [&_input[role=combobox]]:pl-11">
          <CustomerSearchBox searchAction={searchAction} value={customer} onSelect={selectCustomer} />
          <span aria-hidden="true" className="pointer-events-none absolute left-4 top-7 flex h-11 items-center text-muted-foreground">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
          </span>
        </div>
        <p className="text-sm text-muted-foreground">Leave empty to create the default fee for every customer.</p>
        <input type="hidden" name="customer_id" value={customer?.id ?? ""} />
        <input type="hidden" name="customer_email" value={customer?.email ?? ""} />
        {state.fieldErrors?.customer_id && (
          <p id="customer_id-error" className="text-sm text-destructive" aria-live="polite">
            {state.fieldErrors.customer_id.join(" ")}
          </p>
        )}
      </div>

      <SelectInput
        id="cvu_id"
        name="cvu_id"
        label="Account"
        value={cvuId}
        onChange={(event) => setCvuId(event.target.value)}
        disabled={!customerId || !customerAccounts?.items.length}
        error={state.fieldErrors?.cvu_id?.join(" ")}
        options={[
          { value: "", label: "All accounts" },
          ...(customerAccounts?.items.map(({ id, cvu }) => ({ value: id, label: cvu })) ?? []),
        ]}
      />
      {customerId && !customerAccounts && (
        <p role="status" className="text-sm text-muted-foreground">Loading accounts…</p>
      )}
      {customerAccounts?.error && (
        <p role="status" className="text-sm text-destructive">Could not load accounts. Please select the customer again.</p>
      )}
      {customerId && customerAccounts && !customerAccounts.error && customerAccounts.items.length === 0 && (
        <p className="text-sm text-muted-foreground">This customer has no active accounts.</p>
      )}

      <SegmentedControl
        label="Type"
        error={state.fieldErrors?.type?.join(" ")}
        key={values?.type}
        id="type"
        name="type"
        defaultValue={values?.type ?? "DEP"}
        options={[
          { value: "DEP", label: "Deposit" },
          { value: "WDW", label: "Withdrawal" },
        ]}
      />

      <SegmentedControl
        label="Method"
        error={state.fieldErrors?.method?.join(" ")}
        key={values?.method}
        id="method"
        name="method"
        defaultValue={values?.method ?? "cvu"}
        options={[
          { value: "cvu", label: "CVU" },
          { value: "card", label: "Card" },
          { value: "qr", label: "QR" },
        ]}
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
