import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { reactivateFee, revalidatePath } = vi.hoisted(() => ({ reactivateFee: vi.fn(), revalidatePath: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/fees", () => ({ reactivateFee }));
vi.mock("@/services/customers", () => ({ listCustomers: vi.fn() }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { reactivateFeeAction } from "./actions";

function idFormData(id = "fee-1"): FormData {
  const formData = new FormData();
  formData.set("id", id);
  return formData;
}

describe("reactivateFeeAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("reactivates the fee and refreshes the fee pages", async () => {
    reactivateFee.mockResolvedValue({});

    const state = await reactivateFeeAction({}, idFormData());

    expect(reactivateFee).toHaveBeenCalledWith("token", "fee-1");
    expect(revalidatePath).toHaveBeenCalledWith("/fees", "layout");
    expect(state).toEqual({ result: "reactivated" });
  });

  it.each([
    ["FEE_ALREADY_ACTIVE", 409],
    ["ACTIVE_FEE_ALREADY_EXISTS", 409],
    ["CUSTOMER_NOT_ELIGIBLE", 422],
    ["FEE_NOT_FOUND", 404],
  ])("returns %s without refreshing", async (code, status) => {
    reactivateFee.mockRejectedValue(new ApiError("API message", status, code));

    const state = await reactivateFeeAction({}, idFormData());

    expect(state).toEqual({ result: code });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns a generic error for any other failure", async () => {
    reactivateFee.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await reactivateFeeAction({}, idFormData());

    expect(state).toEqual({ result: "error" });
  });
});
