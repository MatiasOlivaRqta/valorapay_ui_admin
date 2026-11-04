import Link from "next/link";

type RecoveryCodesListProps = {
  codes: string[];
};

export function RecoveryCodesList({ codes }: RecoveryCodesListProps) {
  return (
    <div className="space-y-6" role="status">
      <p className="rounded-md border border-border bg-card px-4 py-3 text-sm leading-6">
        Save these recovery codes somewhere safe. Each one can be used once, and
        you won&apos;t see them again.
      </p>
      <ul aria-label="Recovery codes" className="grid grid-cols-2 gap-3">
        {codes.map((code) => (
          <li
            key={code}
            className="rounded-md border border-border bg-card px-3 py-2 font-mono text-sm"
          >
            {code}
          </li>
        ))}
      </ul>
      <Link
        href="/"
        className="flex h-11 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-on-primary transition-colors duration-150 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
      >
        I&apos;ve saved them
      </Link>
    </div>
  );
}
