import "server-only";

import type { components } from "@/types/api";
import { apiRequest } from "./apiClient";

export function logIn(
  email: string,
  password: string,
): Promise<components["schemas"]["AccessTokenResource"]> {
  return apiRequest<components["schemas"]["AccessTokenResource"]>(
    "/admin/auth/login",
    { method: "POST", body: { email, password } },
  );
}

export function getCurrentAdmin(
  token: string,
): Promise<components["schemas"]["AdminResource"]> {
  return apiRequest<components["schemas"]["AdminResource"]>("/admin/me", {
    token,
  });
}
