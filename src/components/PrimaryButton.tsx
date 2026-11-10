import type { ComponentProps } from "react";

type PrimaryButtonProps = ComponentProps<"button"> & {
  pending: boolean;
  pendingLabel: string;
};

export function PrimaryButton({
  pending,
  pendingLabel,
  children,
  disabled,
  className = "",
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      {...props}
      disabled={pending || disabled}
      aria-busy={pending}
      className={`min-h-11 w-full cursor-pointer rounded-full bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
