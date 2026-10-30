import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PanelHeader } from "@/components/PanelHeader";
import { ApiError } from "@/services/apiClient";
import { getCurrentAdmin } from "@/services/auth";
import { readAdminSession } from "@/session/adminSession";
import type { components } from "@/types/api";
import { logOutAction } from "./actions";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function PanelPage() {
  const token = await readAdminSession();

  if (!token) {
    redirect("/login");
  }

  let admin: components["schemas"]["AdminResource"];

  try {
    admin = await getCurrentAdmin(token);
  } catch (error) {
    if (error instanceof ApiError && error.code === "UNAUTHENTICATED") {
      redirect("/login");
    }

    throw error;
  }

  return (
    <div className="min-h-dvh bg-background">
      <PanelHeader email={admin.email} logOutAction={logOutAction} />
      <main className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-12 sm:py-16">
        <p className="text-xs font-medium tracking-[0.2em] text-accent uppercase">
          Overview
        </p>
        <h1 className="mt-4 font-display text-[44px] leading-tight font-semibold break-words">
          Welcome, {admin.name}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          This is the ValorePay administration panel.
        </p>
      </main>
    </div>
  );
}
