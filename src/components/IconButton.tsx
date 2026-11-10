import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  label: string;
  icon: ReactNode;
  tone?: "default" | "destructive";
  href?: string;
};

export function IconButton({ label, icon, tone = "default", href, className = "", type = "button", ...props }: IconButtonProps) {
  const classes = `relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none ${tone === "destructive" ? "text-destructive hover:bg-destructive/15" : "text-muted-foreground hover:bg-muted hover:text-foreground"} ${className}`;
  const content = (
    <>
      {icon}
      <span className="sr-only">{label}</span>
    </>
  );

  if (href !== undefined) {
    return <Link href={href} aria-label={label} title={label} className={classes}>{content}</Link>;
  }

  return <button {...props} type={type} aria-label={label} title={label} className={classes}>{content}</button>;
}
