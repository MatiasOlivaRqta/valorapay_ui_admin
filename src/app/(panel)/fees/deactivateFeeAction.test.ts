import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { deactivateFee, revalidatePath } = vi.hoisted(() => ({ deactivateFee: vi.fn(), revalidatePath: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/fees", () => ({ deactivateFee, reactivateFee: vi.fn() }));
vi.mock("@/services/customers", () => ({ listCustomers: vi.fn() }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { deactivateFeeAction } from "./actions";

function deactivateFormData(): FormData {
  const formData = new FormData();
  formData.set("id", "fee-1");
  formData.set("code", "123456");
  return formData;
}

describe("deactivateFeeAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("deactivates the fee with the authenticator code and refreshes the fee pages", async () => {
    deactivateFee.mockResolvedValue({});

    const state = await deactivateFeeAction({}, deactivateFormData());

    expect(deactivateFee).toHaveBeenCalledWith("token", "fee-1", { code: "123456" });
    expect(revalidatePath).toHaveBeenCalledWith("/fees", "layout");
    expect(state).toEqual({ result: "deactivated" });
  });

  it.each([
    ["INVALID_TWO_FACTOR_CODE", 422],
    ["TOO_MANY_TWO_FACTOR_ATTEMPTS", 429],
    ["FEE_ALREADY_INACTIVE", 409],
    ["FEE_NOT_FOUND", 404],
    ["VALIDATION_ERROR", 422],
  ])("returns %s without refreshing", async (code, status) => {
    deactivateFee.mockRejectedValue(new ApiError("API message", status, code));

    const state = await deactivateFeeAction({}, deactivateFormData());

    expect(state).toEqual({ result: code });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns a generic error for any other failure", async () => {
    deactivateFee.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await deactivateFeeAction({}, deactivateFormData());

    expect(state).toEqual({ result: "error" });
  });
});
