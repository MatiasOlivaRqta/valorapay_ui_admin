"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { ResendVerificationEmailButton } from "./ResendVerificationEmailButton";
import { DeactivateCustomerButton } from "./DeactivateCustomerButton";
import { IconButton } from "./IconButton";
import { ReactivateCustomerButton } from "./ReactivateCustomerButton";

type CustomerActionsMenuProps = {
  customerId: string;
  customerName: string;
  status: "active" | "pending" | "deactivated";
  deactivateAction: ComponentProps<typeof DeactivateCustomerButton>["action"];
  reactivateAction: ComponentProps<typeof ReactivateCustomerButton>["action"];
  resendAction: ComponentProps<typeof ResendVerificationEmailButton>["action"];
};

export function CustomerActionsMenu({ customerId, customerName, status, deactivateAction, reactivateAction, resendAction }: CustomerActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, right: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')?.focus();
    function handleOutsideClick(event: MouseEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };
  const sharedProps = { customerId, customerName, asMenuItem: true };

  return (
    <div ref={containerRef} className="shrink-0">
      <IconButton
        ref={buttonRef}
        label="Customer actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        className="aria-expanded:bg-primary aria-expanded:text-on-primary aria-expanded:hover:bg-primary aria-expanded:hover:text-on-primary"
        onClick={() => {
          const rect = buttonRef.current?.getBoundingClientRect();
          if (rect) setPosition({ top: rect.bottom, right: window.innerWidth - rect.right });
          setOpen(!open);
        }}
        icon={<svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>}
      />
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        aria-label="Customer actions"
        hidden={!open}
        style={position}
        className="fixed z-30 w-64 rounded-2xl border border-border bg-card shadow-lg"
        onClick={(event) => {
          if (event.target instanceof Element && menuRef.current?.contains(event.target) && event.target.closest('[role="menuitem"]')) closeMenu();
        }}
        onKeyDown={(event) => {
          if (!(event.target instanceof Node) || !menuRef.current?.contains(event.target)) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeMenu();
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const items = Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)'));
            const index = items.findIndex((item) => item === document.activeElement);
            const direction = event.key === "ArrowDown" ? 1 : -1;
            items[(index + direction + items.length) % items.length]?.focus();
          }
        }}
      >
        {open && <div role="presentation" className="border-b border-border px-4 py-3">
          <p className="break-words text-sm font-semibold text-foreground">{customerName}</p>
        </div>}
        <div role="group" className="p-1.5">
          <Link role="menuitem" tabIndex={-1} href={`/customers/${customerId}/edit`} className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
            View
          </Link>
        </div>
        <div role="group" className="border-t border-border p-1.5">
          {status === "active" && <DeactivateCustomerButton {...sharedProps} action={deactivateAction} />}
          {status === "pending" && <ResendVerificationEmailButton {...sharedProps} action={resendAction} />}
          {status === "deactivated" && <ReactivateCustomerButton {...sharedProps} action={reactivateAction} />}
        </div>
      </div>
    </div>
  );
}
