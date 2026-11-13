"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
type ListSearchProps = {
  label: string;
  navigate: (changes: { search: string }) => void;
  placeholder?: string;
  className?: string;
};

export function ListSearch({ label, navigate, placeholder, className }: ListSearchProps) {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const [search, setSearch] = useState(urlSearch);
  const [previousUrlSearch, setPreviousUrlSearch] = useState(urlSearch);
  const [isDebouncePending, setIsDebouncePending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (previousUrlSearch !== urlSearch) {
    setPreviousUrlSearch(urlSearch);
    if (!isDebouncePending) {
      setSearch(urlSearch);
    }
  }

  return (
    <input
      type="search"
      maxLength={100}
      aria-label={label}
      placeholder={placeholder}
      value={search}
      onChange={(event) => {
        const text = event.target.value;
        setSearch(text);
        clearTimeout(timer.current);
        setIsDebouncePending(true);
        timer.current = setTimeout(() => {
          timer.current = undefined;
          setIsDebouncePending(false);
          navigate({ search: text });
        }, 300);
      }}
      className={className ?? "h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"}
    />
  );
}
