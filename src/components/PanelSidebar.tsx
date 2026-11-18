"use client";

import { useId, useState, type ComponentProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOutForm } from "@/components/LogOutForm";
import { Wordmark } from "@/components/Wordmark";

type PanelSidebarProps = {
  email: string;
  logOutAction: ComponentProps<typeof LogOutForm>["action"];
};

const sections = [
  { href: "/customers", label: "Customers", icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87" },
  { href: "/fees", label: "Fees", icon: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
] as const;

export function PanelSidebar({ email, logOutAction }: PanelSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();

  return (
    <aside className="min-w-0 border-b border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between gap-4 px-6 py-6 lg:px-7">
        <div className="min-w-0">
          <Link href="/" onClick={() => setOpen(false)} className="rounded-sm focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card">
            <Wordmark className="text-2xl" />
          </Link>
          <p className="mt-1 text-xs text-muted-foreground">Administration</p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none lg:hidden"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5">
            <path d={open ? "M6 6l12 12M6 18 18 6" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>
      <div id={menuId} className={`${open ? "flex" : "hidden"} min-h-0 flex-col lg:flex lg:flex-1 lg:overflow-y-auto`}>
        <nav aria-label="Main navigation" className="space-y-1 px-4 pb-6 lg:pt-4">
          {sections.map(({ href, label, icon }) => {
            const current = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`flex h-9 items-center gap-3 rounded-lg px-4 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none ${current ? "bg-accent/10 text-accent" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0">
                  {href === "/customers" && <circle cx="9" cy="7" r="4" />}
                  <path d={icon} />
                </svg>
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-border p-4">
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground uppercase">{email.charAt(0)}</span>
          <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground" title={email}>{email}</p>
          <LogOutForm action={logOutAction} />
        </div>
      </div>
    </aside>
  );
}
