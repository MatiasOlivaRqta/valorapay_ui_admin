"use client";

import { useState, useSyncExternalStore } from "react";

function createNoticeStore() {
  let message: string | null = null;

  return {
    getSnapshot: () => message,
    getServerSnapshot: () => null,
    subscribe(onChange: () => void) {
      const notice = document.cookie
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("fee_notice="))
        ?.slice("fee_notice=".length);

      message = notice === "created" ? "Fee created." : notice === "updated" ? "Fee updated." : null;
      setTimeout(() => {
        document.cookie = "fee_notice=; max-age=0; path=/";
      }, 0);
      onChange();

      return () => {
        message = null;
      };
    },
  };
}

export function FeeNotice() {
  const [store] = useState(createNoticeStore);
  const message = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);

  if (!message) return null;

  return (
    <p role="status" className="flex items-center gap-2 rounded-2xl bg-success/15 px-4 py-3 text-sm text-success">
      <svg aria-hidden="true" className="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
      {message}
    </p>
  );
}
