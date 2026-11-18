import type { ReactNode } from "react";

type NoticeProps = {
  variant: "status" | "error";
  children: ReactNode;
};

export function Notice({ variant, children }: NoticeProps) {
  return (
    <p
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-3xl border px-4 py-3 text-sm ${variant === "error" ? "border-error-border bg-error-background text-destructive" : "border-border bg-card"}`}
    >
      {children}
    </p>
  );
}
