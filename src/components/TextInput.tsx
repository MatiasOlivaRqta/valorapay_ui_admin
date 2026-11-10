import type { ComponentProps } from "react";

type TextInputProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  error?: string;
};

export function TextInput({ id, label, error, className = "", ...props }: TextInputProps) {
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-11 w-full min-w-0 rounded-full border border-border bg-muted px-4 py-2.5 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-invalid:border-destructive ${className}`}
      />
      {error && (
        <p id={`${id}-error`} aria-live="polite" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
