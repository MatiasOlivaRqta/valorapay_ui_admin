import type { ReactNode } from "react";

type StatusPillProps = {
  tone: "success" | "neutral" | "destructive";
  children: ReactNode;
};

const toneClasses = {
  success: "bg-success/15 text-success",
  neutral: "bg-muted text-muted-foreground",
  destructive: "bg-destructive/15 text-destructive",
};

export function StatusPill({ tone, children }: StatusPillProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${toneClasses[tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
