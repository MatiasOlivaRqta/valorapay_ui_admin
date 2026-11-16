import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { deactivateCustomer, revalidatePath } = vi.hoisted(() => ({
  deactivateCustomer: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/customers", () => ({ deactivateCustomer, reactivateCustomer: vi.fn(), resendVerificationEmail: vi.fn() }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { deactivateCustomerAction } from "./actions";

function deactivationFormData(cvuFate: string, code?: string): FormData {
  const formData = new FormData();
  formData.set("id", "customer-1");
  formData.set("cvu_fate", cvuFate);
  if (code) formData.set("code", code);
  return formData;
}

describe("deactivateCustomerAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("sends the receive-only choice without a code", async () => {
    deactivateCustomer.mockResolvedValue({});

    const state = await deactivateCustomerAction({}, deactivationFormData("receive_only"));

    expect(deactivateCustomer).toHaveBeenCalledWith("token", "customer-1", "receive_only", undefined);
    expect(revalidatePath).toHaveBeenCalledWith("/customers");
    expect(state).toEqual({ result: "deactivated" });
  });

  it("sends the close choice with the authenticator code", async () => {
    deactivateCustomer.mockResolvedValue({});

    await deactivateCustomerAction({}, deactivationFormData("close", "123456"));

    expect(deactivateCustomer).toHaveBeenCalledWith("token", "customer-1", "close", "123456");
  });

  it.each([
    ["CUSTOMER_ALREADY_DEACTIVATED", 409],
    ["CUSTOMER_NOT_FOUND", 404],
    ["INVALID_TWO_FACTOR_CODE", 422],
    ["TOO_MANY_TWO_FACTOR_ATTEMPTS", 429],
    ["VALIDATION_ERROR", 422],
    ["BANK_UNAVAILABLE", 502],
    ["CUSTOMER_DEACTIVATION_IN_PROGRESS", 409],
  ])("returns %s without refreshing", async (code, status) => {
    deactivateCustomer.mockRejectedValue(new ApiError("API message", status, code));

    const state = await deactivateCustomerAction({}, deactivationFormData("close", "123456"));

    expect(state).toEqual({ result: code });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
