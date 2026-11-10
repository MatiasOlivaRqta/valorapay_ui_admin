import type { ChangeEventHandler } from "react";

type SegmentedControlProps = {
  id: string;
  label: string;
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
  error?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
};

export function SegmentedControl({ id, label, name, defaultValue, options, error, onChange }: SegmentedControlProps) {
  return (
    <div className="min-w-0 space-y-2">
      <p id={`${id}-label`} className="text-sm font-medium text-foreground">{label}</p>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="flex min-w-0 gap-1 rounded-full border border-border bg-muted p-1 aria-invalid:border-destructive"
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="relative flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full px-3 py-2 text-sm font-medium text-muted-foreground has-[:checked]:bg-primary has-[:checked]:text-on-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-card"
          >
            <input
              onChange={onChange}
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={defaultValue === option.value}
              className="absolute inset-0 m-0 h-full min-h-11 w-full cursor-pointer opacity-0"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} aria-live="polite" className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
