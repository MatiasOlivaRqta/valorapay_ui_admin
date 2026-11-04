import "server-only";

import type { components } from "@/types/api";
import { apiRequest } from "./apiClient";

export function startTwoFactorLinking(
  token: string,
): Promise<components["schemas"]["TwoFactorQrCodeResource"]> {
  return apiRequest<components["schemas"]["TwoFactorQrCodeResource"]>(
    "/admin/two-factor",
    { method: "POST", token },
  );
}

export function confirmTwoFactorLinking(
  token: string,
  code: string,
): Promise<components["schemas"]["TwoFactorLinkedResource"]> {
  return apiRequest<components["schemas"]["TwoFactorLinkedResource"]>(
    "/admin/two-factor/confirm",
    { method: "POST", token, body: { code } },
  );
}
