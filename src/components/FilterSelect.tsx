"use client";

import { useEffect, useId, useRef, useState } from "react";

type FilterSelectProps = {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

export function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  const listId = useId();
  const labelId = `${listId}-label`;
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const activeOption = options[activeIndex];

  useEffect(() => {
    if (!open) return;

    function closeOutside(event: MouseEvent): void {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, [open]);

  function openList(): void {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : options.length > 0 ? 0 : -1);
    setOpen(true);
  }

  function selectOption(optionValue: string): void {
    setOpen(false);
    onChange(optionValue);
  }

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && activeOption ? `${listId}-${activeIndex}` : undefined}
        onClick={() => open ? setOpen(false) : openList()}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) {
              openList();
            } else if (options.length > 0) {
              const direction = event.key === "ArrowDown" ? 1 : -1;
              setActiveIndex((index) => (index + direction + options.length) % options.length);
            }
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!open) openList();
            else if (activeOption) selectOption(activeOption.value);
          } else if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
          } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            setOpen(true);
            setActiveIndex(options.length === 0 ? -1 : event.key === "Home" ? 0 : options.length - 1);
          }
        }}
        className="flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-border bg-muted px-4 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        <span className="shrink-0 text-muted-foreground">
          <span id={labelId}>{label}</span><span aria-hidden="true">:</span>
        </span>
        <span className="truncate font-medium text-foreground">{options[selectedIndex]?.label ?? ""}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="ml-auto shrink-0 text-muted-foreground">
          <path d={open ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
        </svg>
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-labelledby={labelId} className="absolute top-full z-10 mt-1 w-full rounded-xl border border-border bg-card py-1 shadow-sm">
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option.value === value}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActiveIndex(index)}
              onClick={() => selectOption(option.value)}
              className={`flex cursor-pointer items-center gap-2 px-4 py-2 text-sm hover:bg-muted ${option.value === value ? "bg-primary/10 text-primary" : index === activeIndex ? "bg-muted text-foreground" : "text-foreground"}`}
            >
              <span className="min-w-0 break-words">{option.label}</span>
              {option.value === value && (
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="ml-auto shrink-0">
                  <path d="m5 12 4 4L19 6" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
