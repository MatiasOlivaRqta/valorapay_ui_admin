"use client";

import { useId, useState, type ComponentProps } from "react";
import type { components } from "@/types/api";
import { CustomerForm } from "./CustomerForm";

type EditCustomerButtonProps = {
  customer: components["schemas"]["CustomerResource"];
  action: ComponentProps<typeof CustomerForm>["action"];
};

const BUTTON_CLASS_NAME = "h-9 shrink-0 cursor-pointer rounded-md border border-border px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";

export function EditCustomerButton({ customer, action }: EditCustomerButtonProps) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string>();
  const headingId = useId();

  return (
    <div>
      <button type="button" className={BUTTON_CLASS_NAME} onClick={() => {
        setNotice(undefined);
        setOpen(true);
      }}>
        Edit
      </button>
      {open && (
        <dialog open aria-labelledby={headingId} className="fixed inset-0 z-50 m-auto max-h-[90vh] overflow-y-auto rounded-md border border-border bg-card p-6 text-foreground shadow-lg">
          <h2 id={headingId} className="mb-4 text-lg font-medium">Edit customer</h2>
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
          <button type="button" className={`${BUTTON_CLASS_NAME} mt-4`} onClick={() => setOpen(false)}>
            Cancel
          </button>
        </dialog>
      )}
      {!open && notice && <p role="status">{notice}</p>}
    </div>
  );
}
