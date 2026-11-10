export default function PanelLoading() {
  return (
    <div aria-busy="true" className="bg-background">
      <span role="status" className="sr-only">
        Loading...
      </span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-12 sm:py-16">
          <div className="h-4 w-20 rounded bg-muted" />
          <div className="mt-4 h-14 w-full max-w-sm rounded bg-muted" />
          <div className="mt-3 h-6 w-full max-w-md rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}
