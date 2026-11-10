"use client";

import { useState } from "react";

type CodeBoxesInputProps = {
  id: string;
  defaultValue?: string;
  error?: string;
};

export function CodeBoxesInput({ id, defaultValue = "", error }: CodeBoxesInputProps) {
  const [value, setValue] = useState(() => defaultValue.replace(/\D/g, "").slice(0, 6));

  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        Authenticator code
      </label>
      <div className="relative">
        <input
          id={id}
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          required
          value={value}
          onChange={(event) => setValue(event.target.value.replace(/\D/g, "").slice(0, 6))}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="absolute inset-0 z-10 h-full w-full min-w-0 cursor-text border-0 bg-transparent text-transparent caret-transparent focus:outline-none"
        />
        <div aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className={`flex h-14 items-center justify-center rounded-2xl border-2 bg-muted text-2xl font-semibold text-foreground ${index === value.length ? "border-primary" : "border-transparent"}`}
            >
              {value[index]}
            </div>
          ))}
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} aria-live="polite" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
