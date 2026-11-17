"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";

export function RemountOnHide({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    return () => setCount(c => c + 1);
  }, []);

  return <Fragment key={count}>{children}</Fragment>;
}
