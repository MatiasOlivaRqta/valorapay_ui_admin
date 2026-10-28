"use client";

export default function PanelError({ retry }: { retry: () => void }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-6 py-12 sm:px-12">
      <section
        aria-labelledby="panel-error-title"
        className="w-full max-w-md rounded-md border border-border bg-card p-6 sm:p-8"
      >
        <h1
          id="panel-error-title"
          className="font-display text-4xl font-semibold"
        >
          Something went wrong.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          We couldn’t load the panel. Please try again.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-8 h-11 w-full cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
