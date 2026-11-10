import { Suspense, type ReactNode } from "react";
import { PanelSession, SidebarSkeleton } from "./PanelSession";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full min-w-0 flex-col bg-background lg:flex-row lg:items-start">
      <Suspense fallback={<SidebarSkeleton />}>
        <PanelSession />
      </Suspense>
      <div className="min-w-0 w-full flex-1 overflow-x-auto">{children}</div>
    </div>
  );
}
