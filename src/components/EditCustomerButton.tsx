"use client";

import { useId, useState, type ComponentProps } from "react";
import type { components } from "@/types/api";
import { IconButton } from "./IconButton";
import { CustomerForm } from "./CustomerForm";

type EditCustomerButtonProps = {
  customer: components["schemas"]["CustomerResource"];
  action: ComponentProps<typeof CustomerForm>["action"];
};

export function EditCustomerButton({ customer, action }: EditCustomerButtonProps) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string>();
  const headingId = useId();

  return (
    <div>
      <IconButton label="Edit" onClick={() => {
        setNotice(undefined);
        setOpen(true);
      }} icon={
        <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m16 3 5 5-12 12-6 1 1-6L16 3Z" />
          <path d="m14 5 5 5" />
        </svg>
      } />
      {open && (
        <dialog open aria-labelledby={headingId} className="fixed inset-0 z-50 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id={headingId} className="text-lg font-medium">Edit customer</h2>
            <IconButton label="Cancel" className="-mr-2" onClick={() => setOpen(false)} icon={
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            } />
          </div>
          <CustomerForm
            action={action}
            initialValues={{
              type: customer.type,
              email: customer.email,
              nick: customer.nick ?? "",
              first_name: customer.first_name ?? "",
              last_name: customer.last_name ?? "",
              dob: customer.dob ?? "",
              gender: customer.gender ?? "",
              is_pep: customer.is_pep ? "on" : "",
            }}
            hiddenFields={{ customer_id: customer.id }}
            submitLabel="Save changes"
            onSaved={(state) => {
              setNotice(state.notice);
              setOpen(false);
            }}
          />
        </dialog>
      )}
      {!open && notice && <p role="status">{notice}</p>}
    </div>
  );
}
