import "server-only";

import type { components } from "@/types/api";
import { apiRequest } from "./apiClient";

export function logIn(
  email: string,
  password: string,
): Promise<components["schemas"]["LogInResource"]> {
  return apiRequest<components["schemas"]["LogInResource"]>(
    "/admin/auth/login",
    { method: "POST", body: { email, password } },
  );
}

export function verifyTwoFactorChallenge(
  token: string,
  code: string,
): Promise<components["schemas"]["AccessTokenResource"]> {
  return apiRequest<components["schemas"]["AccessTokenResource"]>(
    "/admin/auth/two-factor",
    { method: "POST", token, body: { code } },
  );
}

export function getCurrentAdmin(
  token: string,
): Promise<components["schemas"]["AdminResource"]> {
  return apiRequest<components["schemas"]["AdminResource"]>("/admin/me", {
    token,
  });
}

export function logOut(token: string): Promise<null> {
  return apiRequest<null>("/admin/auth/logout", { method: "POST", token });
}
