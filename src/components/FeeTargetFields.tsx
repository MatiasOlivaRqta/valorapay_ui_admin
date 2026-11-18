"use client";

import { useState } from "react";
import { CustomerSearchBox } from "./CustomerSearchBox";
import type { CustomerMatch } from "./CustomerSearchBox";
import { SearchBox } from "./SearchBox";
import { SegmentedControl } from "./SegmentedControl";

export type FeeTargetFieldsProps = {
  initialValues?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  searchAction: (text: string) => Promise<CustomerMatch[]>;
  cvusAction: (customerId: string, text: string) => Promise<{ id: string; cvu: string; alias: string | null }[]>;
};

function customerFromValues(values?: Record<string, string>): CustomerMatch | null {
  return values?.customer_id ? { id: values.customer_id, email: values.customer_email ?? "" } : null;
}

function accountFromValues(values?: Record<string, string>): { id: string; label: string } | null {
  return values?.customer_id && values.cvu_id ? { id: values.cvu_id, label: values.cvu_label ?? "" } : null;
}

export function FeeTargetFields({ initialValues, fieldErrors, searchAction, cvusAction }: FeeTargetFieldsProps) {
  const [previousValues, setPreviousValues] = useState(initialValues);
  const [customer, setCustomer] = useState(() => customerFromValues(initialValues));
  const [account, setAccount] = useState(() => accountFromValues(initialValues));

  if (previousValues !== initialValues) {
    setPreviousValues(initialValues);
    setCustomer(customerFromValues(initialValues));
    setAccount(accountFromValues(initialValues));
  }

  const customerId = customer?.id ?? "";

  function selectCustomer(nextCustomer: CustomerMatch | null): void {
    setCustomer(nextCustomer);
    setAccount(null);
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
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
          {fieldErrors?.customer_id && (
            <p id="customer_id-error" className="text-sm text-destructive" aria-live="polite">
              {fieldErrors.customer_id.join(" ")}
            </p>
          )}
        </div>
  
        <div className="space-y-2">
          <div className="relative [&_input[role=combobox]]:pl-11">
            <SearchBox
              key={customerId}
              label="Account"
              listLabel="Accounts"
              searchOnFocus
              noneLabel="All accounts"
              optionLabel={(item) => item.label}
              searchAction={async (text) => {
                const matches = await cvusAction(customerId, text);
                return matches.map(({ id, cvu, alias }) => ({
                  id,
                  label: alias ? `${cvu} · ${alias}` : cvu,
                }));
              }}
              value={account}
              onSelect={setAccount}
              disabled={!customerId}
              emptyMessage="No accounts match."
              errorMessage="Could not search accounts. Please try again."
            />
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-7 flex h-11 items-center text-muted-foreground">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 21V3h16v18M2 21h20M9 21v-4h6v4M8 7h1m6 0h1M8 11h1m6 0h1" />
              </svg>
            </span>
          </div>
          <input type="hidden" name="cvu_id" value={account?.id ?? ""} />
          <input type="hidden" name="cvu_label" value={account?.label ?? ""} />
          {fieldErrors?.cvu_id && (
            <p id="cvu_id-error" className="text-sm text-destructive" aria-live="polite">
              {fieldErrors.cvu_id.join(" ")}
            </p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 border-t border-border pt-6 sm:grid-cols-2">
        <SegmentedControl
          label="Type"
          error={fieldErrors?.type?.join(" ")}
          key={initialValues?.type}
          id="type"
          name="type"
          defaultValue={initialValues?.type ?? "DEP"}
          options={[
            { value: "DEP", label: "Deposit" },
            { value: "WDW", label: "Withdrawal" },
          ]}
        />
  
        <SegmentedControl
          label="Method"
          error={fieldErrors?.method?.join(" ")}
          key={initialValues?.method}
          id="method"
          name="method"
          defaultValue={initialValues?.method ?? "cvu"}
          options={[
            { value: "cvu", label: "CVU" },
            { value: "card", label: "Card" },
            { value: "qr", label: "QR" },
          ]}
        />
      </div>
    </>
  );
}
