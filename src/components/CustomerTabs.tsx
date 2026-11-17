"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function CustomerTabs({ customerId }: { customerId: string }) {
  const pathname = usePathname();
  const tabs = [
    { label: "Details", href: `/customers/${customerId}/edit` },
    { label: "CVUs", href: `/customers/${customerId}/cvus` },
    { label: "Fees", href: `/customers/${customerId}/fees` },
  ];

  return (
    <nav aria-label="Customer sections" className="flex w-fit gap-1 rounded-full border border-border bg-muted p-1">
      {tabs.map(({ label, href }) => {
        const current = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none ${current ? "bg-primary text-on-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
