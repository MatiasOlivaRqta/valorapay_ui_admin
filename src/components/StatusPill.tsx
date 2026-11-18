import type { ReactNode } from "react";

type StatusPillProps = {
  tone: "success" | "neutral" | "destructive";
  children: ReactNode;
};

const toneClasses = {
  success: "border-success/30 bg-success/10 text-success",
  neutral: "border-muted-foreground/30 bg-muted-foreground/10 text-muted-foreground",
  destructive: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function StatusPill({ tone, children }: StatusPillProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${toneClasses[tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
