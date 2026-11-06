import { withAdminSession } from "@/app/requireAdminSession";
import { PanelHeader } from "@/components/PanelHeader";
import { getCurrentAdmin } from "@/services/auth";
import { logOutAction } from "../actions";

export async function CustomersHeader() {
  const admin = await withAdminSession(getCurrentAdmin);

  return <PanelHeader email={admin.email} logOutAction={logOutAction} />;
}

export function HeaderSkeleton() {
  return (
    <div aria-busy="true" className="border-b border-border bg-card">
      <span role="status" className="sr-only">Loading...</span>
      <div aria-hidden="true" className="mx-auto flex min-h-24 w-full max-w-6xl items-center justify-between gap-6 px-6 py-5 motion-safe:animate-pulse sm:px-12">
        <div className="shrink-0 space-y-2">
          <div className="h-8 w-28 rounded bg-muted" />
          <div className="h-4 w-32 rounded bg-muted" />
        </div>
        <div className="h-5 w-40 min-w-0 rounded bg-muted" />
      </div>
    </div>
  );
}
