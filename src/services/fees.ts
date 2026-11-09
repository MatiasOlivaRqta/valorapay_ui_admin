import "server-only";

import type { paths } from "@/types/api";
import { apiRequest } from "./apiClient";

type CreateFeeOperation = paths["/admin/fees"]["post"];
type CreateFeeBody = CreateFeeOperation["requestBody"]["content"]["application/json"];
type CreateFeeResponse = CreateFeeOperation["responses"][201]["content"]["application/json"];

export function createFee(
  token: string,
  body: CreateFeeBody,
): Promise<CreateFeeResponse["data"]> {
  return apiRequest<CreateFeeResponse["data"]>("/admin/fees", {
    method: "POST",
    token,
    body,
  });
}
