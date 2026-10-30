"use server";

import { redirect } from "next/navigation";
import type { LogOutFormState } from "@/components/LogOutForm";
import { ApiError } from "@/services/apiClient";
import { logOut } from "@/services/auth";
import { clearAdminSession, readAdminSession } from "@/session/adminSession";

export async function logOutAction(): Promise<LogOutFormState> {
  const token = await readAdminSession();

  if (token) {
    try {
      await logOut(token);
    } catch (error) {
      if (!(error instanceof ApiError && error.code === "UNAUTHENTICATED")) {
        return { formError: "Couldn't log out. Please try again." };
      }
    }
  }

  await clearAdminSession();
  redirect("/login");
}
