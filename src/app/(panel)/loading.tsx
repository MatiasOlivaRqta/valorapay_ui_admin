export default function PanelLoading() {
  return (
    <div aria-busy="true" className="min-h-dvh bg-background">
      <span role="status" className="sr-only">
        Loading...
      </span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="border-b border-border bg-card">
          <div className="mx-auto flex min-h-24 w-full max-w-6xl items-center justify-between gap-6 px-6 py-5 sm:px-12">
            <div className="shrink-0 space-y-2">
              <div className="h-8 w-28 rounded bg-muted" />
              <div className="h-4 w-32 rounded bg-muted" />
            </div>
            <div className="h-5 w-40 min-w-0 rounded bg-muted" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-12 sm:py-16">
          <div className="h-4 w-20 rounded bg-muted" />
          <div className="mt-4 h-14 w-full max-w-sm rounded bg-muted" />
          <div className="mt-3 h-6 w-full max-w-md rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}
