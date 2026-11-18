import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  action?: ReactNode;
};

export function PageHeader({ title, action }: PageHeaderProps) {
  return (
    <header className="flex min-w-0 flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-[32px] leading-tight font-medium break-words">{title}</h1>
      {action}
    </header>
  );
}
