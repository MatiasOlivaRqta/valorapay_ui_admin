"use client";

import { FeeAmountInput } from "./FeeAmountInput";
import { FeeTargetFields, type FeeTargetFieldsProps } from "./FeeTargetFields";

type FeeFormFieldsProps = FeeTargetFieldsProps & {
  percentageDefaultValue: string;
  percentageKey?: string;
  fixedDefaultValue: string;
  fixedKey?: string;
};

export function FeeFormFields({
  initialValues,
  fieldErrors,
  searchAction,
  cvusAction,
  percentageDefaultValue,
  percentageKey,
  fixedDefaultValue,
  fixedKey,
}: FeeFormFieldsProps) {
  return (
    <div className="space-y-6">
      <FeeTargetFields
        initialValues={initialValues}
        fieldErrors={fieldErrors}
        searchAction={searchAction}
        cvusAction={cvusAction}
      />
      <div className="grid grid-cols-1 gap-6 border-t border-border pt-6 sm:grid-cols-2">
        <div className="relative min-w-0">
          <FeeAmountInput
            key={percentageKey}
            kind="percentage"
            label="Percentage (%)"
            error={fieldErrors?.fee_percentage?.join(" ")}
            id="fee_percentage"
            name="fee_percentage"
            type="text"
            inputMode="decimal"
            defaultValue={percentageDefaultValue}
            className="h-14 pr-10 text-2xl! tabular-nums"
            required
          />
          <span aria-hidden="true" className="pointer-events-none absolute right-4 top-7 flex h-14 items-center text-xl text-muted-foreground">%</span>
        </div>
        <div className="relative min-w-0">
          <FeeAmountInput
            key={fixedKey}
            kind="fixed"
            label="Fixed amount ($)"
            error={fieldErrors?.fee_fix?.join(" ")}
            id="fee_fix"
            name="fee_fix"
            type="text"
            inputMode="decimal"
            defaultValue={fixedDefaultValue}
            className="h-14 pl-10 text-2xl! tabular-nums"
            required
          />
          <span aria-hidden="true" className="pointer-events-none absolute left-4 top-7 flex h-14 items-center text-xl text-muted-foreground">$</span>
        </div>
      </div>
    </div>
  );
}
