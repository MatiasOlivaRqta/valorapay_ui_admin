"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { components } from "@/types/api";

type CustomerMatch = Pick<components["schemas"]["CustomerResource"], "id" | "email">;

type CustomerPickerProps = {
  searchAction: (text: string) => Promise<CustomerMatch[]>;
};

export function CustomerPicker({ searchAction }: CustomerPickerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const listId = useId();
  const urlEmail = searchParams.get("customer_email") ?? "";
  const [previousUrlEmail, setPreviousUrlEmail] = useState(urlEmail);
  const [text, setText] = useState(urlEmail);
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
  }, [urlEmail]);

  if (previousUrlEmail !== urlEmail) {
    setPreviousUrlEmail(urlEmail);
    setText(urlEmail);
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
      if (searchParams.has("customer_id")) selectCustomer();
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

  function selectCustomer(customer?: CustomerMatch): void {
    clearTimeout(timer.current);
    requestCounter.current += 1;
    setText(customer?.email ?? "");
    setMatches([]);
    setActiveIndex(-1);
    setSearchError(false);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (customer) {
      params.set("customer_id", customer.id);
      params.set("customer_email", customer.email);
    } else {
      params.delete("customer_id");
      params.delete("customer_email");
    }
    const query = params.toString();
    router.replace(query ? `/fees?${query}` : "/fees");
  }

  return (
    <div className="relative">
      <label className="flex flex-col gap-1">
        Customer
        <input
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
          className="h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
      </label>
      {matches.length > 0 && (
        <ul id={listId} role="listbox" aria-label="Customers" className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-card shadow-md">
          {matches.map((customer, index) => (
            <li key={customer.id} role="presentation">
              <button
                id={`${listId}-${index}`}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                tabIndex={-1}
                onClick={() => selectCustomer(customer)}
                className={`w-full cursor-pointer px-3 py-3 text-left text-sm hover:bg-muted ${index === activeIndex ? "bg-muted" : ""}`}
              >
                {customer.email}
              </button>
            </li>
          ))}
        </ul>
      )}
      {searchError && <p role="status" className="mt-2 text-sm text-muted-foreground">Could not search customers. Please try again.</p>}
      {(searchParams.has("customer_id") || text) && (
        <button type="button" onClick={() => selectCustomer()} className="mt-2 min-h-11 cursor-pointer rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground">
          Clear customer
        </button>
      )}
    </div>
  );
}
