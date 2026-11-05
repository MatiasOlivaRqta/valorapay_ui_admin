"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function CustomerSearch() {
  const router = useRouter();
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
      aria-label="Search customers"
      value={search}
      onChange={(event) => {
        const text = event.target.value;
        setSearch(text);
        clearTimeout(timer.current);
        setIsDebouncePending(true);
        timer.current = setTimeout(() => {
          timer.current = undefined;
          setIsDebouncePending(false);
          const params = new URLSearchParams({ search: text });
          router.replace(text === "" ? "/customers" : `/customers?${params.toString()}`);
        }, 300);
      }}
      className="h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    />
  );
}
