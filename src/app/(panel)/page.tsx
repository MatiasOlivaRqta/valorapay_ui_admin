import { PageHeader } from "@/components/PageHeader";
import type { Metadata } from "next";
import { withAdminSession } from "@/app/requireAdminSession";
import { getCurrentAdmin } from "@/services/auth";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function PanelPage() {
  await withAdminSession(getCurrentAdmin);

  return (
    <div className="min-h-dvh bg-background">
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <PageHeader title="Overview" />
      </main>
    </div>
  );
}
