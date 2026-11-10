import { withAdminSession } from "@/app/requireAdminSession";
import { PanelSidebar } from "@/components/PanelSidebar";
import { getCurrentAdmin } from "@/services/auth";
import { logOutAction } from "./actions";

export async function PanelSession() {
  const admin = await withAdminSession(getCurrentAdmin);

  return <PanelSidebar email={admin.email} logOutAction={logOutAction} />;
}

export function SidebarSkeleton() {
  return (
    <div aria-busy="true" className="min-w-0 border-b border-border bg-card lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">
      <span role="status" className="sr-only">Loading...</span>
      <div aria-hidden="true" className="flex items-center justify-between gap-4 px-6 py-5 motion-safe:animate-pulse lg:px-7 lg:py-8">
        <div className="shrink-0 space-y-2">
          <div className="h-8 w-28 rounded bg-muted" />
          <div className="h-4 w-32 rounded bg-muted" />
        </div>
        <div className="size-11 shrink-0 rounded bg-muted lg:hidden" />
      </div>
      <div aria-hidden="true" className="hidden space-y-3 px-4 motion-safe:animate-pulse lg:block">
        <div className="h-11 rounded-lg bg-muted" />
        <div className="h-11 rounded-lg bg-muted" />
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden space-y-4 border-t border-border p-6 motion-safe:animate-pulse lg:block">
        <div className="h-5 w-full rounded bg-muted" />
        <div className="h-9 w-20 rounded bg-muted" />
      </div>
    </div>
  );
}
