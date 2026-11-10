"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { components } from "@/types/api";

export type CustomerMatch = Pick<components["schemas"]["CustomerResource"], "id" | "email">;

type CustomerSearchBoxProps = {
  searchAction: (text: string) => Promise<CustomerMatch[]>;
  value: CustomerMatch | null;
  onSelect: (customer: CustomerMatch | null) => void;
};

export function CustomerSearchBox({ searchAction, value, onSelect }: CustomerSearchBoxProps) {
  const listId = useId();
  const selectedId = value?.id ?? "";
  const selectedEmail = value?.email ?? "";
  const [previousSelectedEmail, setPreviousSelectedEmail] = useState(selectedEmail);
  const [previousSelectedId, setPreviousSelectedId] = useState(selectedId);
  const [text, setText] = useState(selectedEmail);
  const [matches, setMatches] = useState<CustomerMatch[]>([]);
  const [searchError, setSearchError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const requestCounter = useRef(0);

  useEffect(() => () => {
    clearTimeout(timer.current);
    requestCounter.current += 1;
  }, []);

  useEffect(() => {
    clearTimeout(timer.current);
    requestCounter.current += 1;
  }, [selectedEmail, selectedId]);

  if (previousSelectedEmail !== selectedEmail || previousSelectedId !== selectedId) {
    setPreviousSelectedId(selectedId);
    setPreviousSelectedEmail(selectedEmail);
    setText(selectedEmail);
    setMatches([]);
    setActiveIndex(-1);
    setSearchError(false);
  }

  function changeText(value: string): void {
    setText(value);
    setMatches([]);
    setActiveIndex(-1);
    setSearchError(false);
    clearTimeout(timer.current);
    const request = ++requestCounter.current;
    if (!value.trim()) {
      onSelect(null);
      return;
    }

    timer.current = setTimeout(async () => {
      try {
        const results = await searchAction(value);
        if (request === requestCounter.current) setMatches(results);
      } catch {
        if (request === requestCounter.current) setSearchError(true);
      }
    }, 300);
  }

  function selectCustomer(customer: CustomerMatch | null): void {
    clearTimeout(timer.current);
    requestCounter.current += 1;
    setText(customer?.email ?? value?.email ?? "");
    setMatches([]);
    setActiveIndex(-1);
    setSearchError(false);
    onSelect(customer);
  }

  return (
    <div className="relative min-w-0">
      <label htmlFor={`${listId}-input`} className="mb-2 block text-sm font-medium text-foreground">
        Customer
      </label>
      <div className="relative">
        <input
          id={`${listId}-input`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={matches.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          maxLength={100}
          value={text}
          onChange={(event) => changeText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              clearTimeout(timer.current);
              requestCounter.current += 1;
              setMatches([]);
              setActiveIndex(-1);
            }
            if (matches.length === 0) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => (index + 1) % matches.length);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => (index <= 0 ? matches.length : index) - 1);
            }
            if (event.key === "Enter" && activeIndex >= 0) {
              event.preventDefault();
              selectCustomer(matches[activeIndex]);
            }
          }}
          className="min-h-11 w-full min-w-0 rounded-full border border-border bg-muted px-4 py-2.5 pr-12 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        />
        {(value || text) && (
          <button
            type="button"
            aria-label="Clear customer"
            title="Clear customer"
            onClick={() => selectCustomer(null)}
            className="group absolute right-1 top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <span className="flex size-8 items-center justify-center rounded-full group-hover:bg-border">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </span>
          </button>
        )}
      </div>
      {matches.length > 0 && (
        <ul id={listId} role="listbox" aria-label="Customers" className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-3xl border border-border bg-card shadow-md">
          {matches.map((customer, index) => (
            <li key={customer.id} role="presentation">
              <button
                id={`${listId}-${index}`}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                tabIndex={-1}
                onClick={() => selectCustomer(customer)}
                className={`min-h-11 w-full cursor-pointer break-all px-4 py-3 text-left text-sm hover:bg-muted ${index === activeIndex ? "bg-muted" : ""}`}
              >
                {customer.email}
              </button>
            </li>
          ))}
        </ul>
      )}
      {searchError && <p role="status" className="mt-2 text-sm text-muted-foreground">Could not search customers. Please try again.</p>}
    </div>
  );
}
