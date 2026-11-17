"use client";

import { useRef, type ComponentProps } from "react";
import { TextInput } from "./TextInput";

type FeeAmountInputProps = ComponentProps<typeof TextInput> & {
  kind: "percentage" | "fixed";
};

const PERCENTAGE_PATTERN = /^(100(\.0{0,2})?|\d{0,2}(\.\d{0,2})?)$/;
const FIXED_AMOUNT_PATTERN = /^\d{0,6}(\.\d{0,2})?$/;

export function FeeAmountInput({ kind, defaultValue, onChange, ...props }: FeeAmountInputProps) {
  const lastValidValue = useRef(String(defaultValue ?? ""));
  const pattern = kind === "percentage" ? PERCENTAGE_PATTERN : FIXED_AMOUNT_PATTERN;

  return (
    <TextInput
      {...props}
      defaultValue={defaultValue}
      type="text"
      inputMode="decimal"
      onChange={(event) => {
        if (pattern.test(event.currentTarget.value)) {
          lastValidValue.current = event.currentTarget.value;
        } else {
          event.currentTarget.value = lastValidValue.current;
        }
        onChange?.(event);
      }}
    />
  );
}
