type PanelHeaderProps = {
  email: string;
};

export function PanelHeader({ email }: PanelHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex min-h-24 w-full max-w-6xl items-center justify-between gap-6 px-6 py-5 sm:px-12">
        <div className="shrink-0">
          <p className="font-display text-2xl font-medium tracking-tight">
            ValorePay
          </p>
          <p className="mt-1 text-xs font-medium tracking-[0.2em] text-accent uppercase">
            Administration
          </p>
        </div>
        <p className="min-w-0 truncate text-sm text-muted-foreground" title={email}>
          {email}
        </p>
      </div>
    </header>
  );
}
