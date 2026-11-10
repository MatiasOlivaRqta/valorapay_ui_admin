import type { ReactNode } from "react";

type AuthLayoutProps = {
  title: string;
  description: string;
  titleId: string;
  children: ReactNode;
};

export function AuthLayout({
  title,
  description,
  titleId,
  children,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-dvh min-w-0 bg-background lg:grid-cols-2">
      <aside className="hidden min-w-0 border-r border-border bg-card px-16 py-20 lg:flex lg:items-center xl:px-24">
        <div className="min-w-0 max-w-sm">
          <p className="font-display text-5xl font-semibold tracking-tight text-accent xl:text-6xl">
            ValorePay
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Administration
          </p>
          <p className="mt-8 max-w-xs text-sm leading-7 text-muted-foreground">
            Secure access for the ValorePay operations team.
          </p>
        </div>
      </aside>

      <section
        aria-labelledby={titleId}
        className="flex min-w-0 items-center justify-center px-4 py-8 sm:px-8 lg:py-20"
      >
        <div className="w-full min-w-0 max-w-md rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="mb-8 lg:hidden">
            <p className="font-display text-2xl font-semibold tracking-tight text-accent">
              ValorePay
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Administration
            </p>
          </div>

          <header className="mb-8">
            <h1 id={titleId} className="break-words font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </header>

          {children}
        </div>
      </section>
    </main>
  );
}
