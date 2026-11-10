import Link from "next/link";

type RecoveryCodesListProps = {
  codes: string[];
};

export function RecoveryCodesList({ codes }: RecoveryCodesListProps) {
  return (
    <div className="space-y-6" role="status">
      <p className="rounded-2xl border border-border bg-muted px-4 py-3 text-sm leading-6">
        Save these recovery codes somewhere safe. Each one can be used once, and
        you won&apos;t see them again.
      </p>
      <ul aria-label="Recovery codes" className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        {codes.map((code) => (
          <li
            key={code}
            className="rounded-2xl border border-border bg-muted min-w-0 break-words px-3 py-3 text-center font-mono text-sm"
          >
            {code}
          </li>
        ))}
      </ul>
      <Link
        href="/"
        className="flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none"
      >
        I&apos;ve saved them
      </Link>
    </div>
  );
}
