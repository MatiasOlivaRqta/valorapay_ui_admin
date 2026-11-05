"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function CustomerSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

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
        timer.current = setTimeout(() => {
          const params = new URLSearchParams({ search: text });
          router.replace(text === "" ? "/customers" : `/customers?${params.toString()}`);
        }, 300);
      }}
      className="h-11 w-full rounded-md border border-border bg-card px-3 text-base text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    />
  );
}
