import type { ComponentProps } from "react";
import Link from "next/link";
import { LogOutForm } from "@/components/LogOutForm";

type PanelHeaderProps = {
  email: string;
  logOutAction: ComponentProps<typeof LogOutForm>["action"];
};

export function PanelHeader({ email, logOutAction }: PanelHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex min-h-24 w-full max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-5 sm:px-12">
        <div className="shrink-0">
          <Link href="/" className="rounded-sm font-display text-2xl font-medium tracking-tight focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card">
            ValorePay
          </Link>
          <p className="mt-1 text-xs font-medium tracking-[0.2em] text-accent uppercase">
            Administration
          </p>
        </div>
        <nav aria-label="Main navigation" className="flex items-center gap-6">
          <Link href="/customers" className="rounded-sm text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none">
            Customers
          </Link>
          <Link href="/fees/new" className="rounded-sm text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none">
            Fees
          </Link>
        </nav>
        <div className="flex min-w-0 items-center gap-3">
          <p className="min-w-0 truncate text-sm text-muted-foreground" title={email}>
            {email}
          </p>
          <LogOutForm action={logOutAction} />
        </div>
      </div>
    </header>
  );
}
