"use client";

import { useActionState, useId, useState } from "react";
import { FeeAmountInput } from "./FeeAmountInput";
import { FeeTargetFields } from "./FeeTargetFields";
import type { FeeTargetFieldsProps } from "./FeeTargetFields";
import { CodeBoxesInput } from "./CodeBoxesInput";
import { PrimaryButton } from "./PrimaryButton";
import { IconButton } from "./IconButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";
import type { paths } from "@/types/api";

export type EditFeeFormState = {
  values?: Record<string, string>;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

type Fee = paths["/admin/fees"]["get"]["responses"][200]["content"]["application/json"]["data"][number];
type EditFeeFormProps = {
  fee: Pick<Fee, "id" | "type" | "method" | "customer_id" | "customer_email" | "cvu_id" | "cvu" | "fee_percentage" | "fee_fix">;
  action: (prevState: EditFeeFormState, formData: FormData) => Promise<EditFeeFormState>;
  searchAction: FeeTargetFieldsProps["searchAction"];
  cvusAction: FeeTargetFieldsProps["cvusAction"];
};

const INITIAL_STATE: EditFeeFormState = {};

function formatDecimal(value: number): string {
  return `${Math.trunc(value / 100)}.${String(value % 100).padStart(2, "0")}`;
}

export function EditFeeForm({ fee, action, searchAction, cvusAction }: EditFeeFormProps) {
  return (
    <EditFeeFormBody
      key={JSON.stringify(fee)}
      fee={fee}
      action={action}
      searchAction={searchAction}
      cvusAction={cvusAction}
    />
  );
}

function EditFeeFormBody({ fee, action, searchAction, cvusAction }: EditFeeFormProps) {
  const [open, setOpen] = useState(false);
  const [dismissedState, setDismissedState] = useState<EditFeeFormState>();
  const [dialogSession, setDialogSession] = useState(0);
  const [state, formAction, pending] = useActionState(async (prevState: EditFeeFormState, formData: FormData) => {
    const nextState = await action(prevState, formData);
    if (Object.keys(nextState.fieldErrors ?? {}).some((field) => field !== "code")) setOpen(false);
    return nextState;
  }, INITIAL_STATE);
  const headingId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const dialogState = state === dismissedState ? INITIAL_STATE : state;
  const openDialog = () => {
    setDismissedState(state);
    setDialogSession((session) => session + 1);
    setOpen(true);
  };
  const values = state.values;
  const [initialTargetValues] = useState(() => ({
    customer_id: fee.customer_id ?? "",
    customer_email: fee.customer_email ?? "",
    cvu_id: fee.cvu_id ?? "",
    cvu_label: fee.cvu ?? "",
    type: fee.type,
    method: fee.method,
  }));

  return (
    <form action={formAction} onSubmit={() => setOpen(true)} className="min-w-0 space-y-6">
      <FeeTargetFields
        initialValues={values ?? initialTargetValues}
        fieldErrors={state.fieldErrors}
        searchAction={searchAction}
        cvusAction={cvusAction}
      />
      {!(values?.customer_email ?? fee.customer_email) && (
        <p className="text-sm text-muted-foreground">Default</p>
      )}

      <div className="relative">
        <FeeAmountInput
          kind="percentage"
          label="Percentage (%)"
          error={state.fieldErrors?.fee_percentage?.join(" ")}
          key={values?.fee_percentage}
          id="fee_percentage"
          name="fee_percentage"
          type="text"
          inputMode="decimal"
          defaultValue={values?.fee_percentage ?? formatDecimal(fee.fee_percentage)}
          className="h-16 pr-12 text-3xl! tabular-nums"
          required
        />
        <span aria-hidden="true" className="pointer-events-none absolute right-5 top-11 text-xl text-muted-foreground">%</span>
      </div>

      <div className="relative">
        <FeeAmountInput
          kind="fixed"
          label="Fixed amount ($)"
          error={state.fieldErrors?.fee_fix?.join(" ")}
          key={values?.fee_fix}
          id="fee_fix"
          name="fee_fix"
          type="text"
          inputMode="decimal"
          defaultValue={values?.fee_fix ?? formatDecimal(fee.fee_fix)}
          className="h-16 pl-10 text-3xl! tabular-nums"
          required
        />
        <span aria-hidden="true" className="pointer-events-none absolute left-5 top-11 text-xl text-muted-foreground">$</span>
      </div>

      <PrimaryButton type="button" pending={pending} pendingLabel="Save changes" onClick={openDialog}>
        Save changes
      </PrimaryButton>

      {open && <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/50" />}
      <dialog
        ref={dialogRef}
        open={open}
        aria-modal="true"
        aria-labelledby={headingId}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        className="fixed inset-x-0 bottom-0 top-auto z-50 m-0 max-h-[90dvh] w-full max-w-none space-y-6 overflow-y-auto rounded-t-3xl border border-border bg-card p-6 text-foreground shadow-lg sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:h-fit sm:w-[calc(100%-2rem)] sm:max-w-lg sm:rounded-3xl"
      >
        <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-border sm:hidden" />
        <div className="flex items-center justify-between gap-4">
          <h2 id={headingId} className="font-display text-2xl font-semibold">Confirm changes</h2>
          <IconButton label="Cancel" onClick={() => setOpen(false)} icon={
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          } />
        </div>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code from your authenticator app. The new values apply right away.
        </p>
        <CodeBoxesInput
          error={dialogState.fieldErrors?.code?.join(" ")}
          key={`${dialogSession}-${dialogState.values?.code ?? ""}`}
          id="code"
          defaultValue={dialogState.values?.code ?? ""}
        />

        {dialogState.formError && (
          <p
            role="alert"
            className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {dialogState.formError}
          </p>
        )}

        <PrimaryButton type="submit" pending={pending} pendingLabel="Confirm and save">
          Confirm and save
        </PrimaryButton>
      </dialog>
    </form>
  );
}
