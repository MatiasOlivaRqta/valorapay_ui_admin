import "server-only";

import { redirect } from "next/navigation";
import { ApiError } from "@/services/apiClient";
import { readAdminSession } from "@/session/adminSession";

export async function requireAdminSession(): Promise<string> {
  const token = await readAdminSession();

  if (!token) {
    redirect("/login");
  }

  return token;
}

export async function withAdminSession<T>(
  request: (token: string) => Promise<T>,
): Promise<T> {
  const token = await requireAdminSession();

  try {
    return await request(token);
  } catch (error) {
    if (error instanceof ApiError && error.code === "UNAUTHENTICATED") {
      redirect("/login");
    }

    throw error;
  }
}
