"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { IconButton } from "./IconButton";

type ActionsMenuProps = {
  label: string;
  header: ReactNode;
  children: ReactNode;
};

export function ActionsMenu({ label, header, children }: ActionsMenuProps) {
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

  return (
    <div ref={containerRef} className="shrink-0">
      <IconButton
        ref={buttonRef}
        label={label}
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
        aria-label={label}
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
        {open && <div role="presentation" className="border-b border-border px-4 py-3">{header}</div>}
        {children}
      </div>
    </div>
  );
}
