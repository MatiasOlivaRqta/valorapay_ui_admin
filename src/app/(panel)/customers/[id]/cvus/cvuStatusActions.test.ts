import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { deactivateCvu, reactivateCvu, revalidatePath } = vi.hoisted(() => ({
  deactivateCvu: vi.fn(),
  reactivateCvu: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/cvus", () => ({ deactivateCvu, reactivateCvu }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { deactivateCvuAction, reactivateCvuAction } from "./actions";

function deactivateFormData(): FormData {
  const formData = new FormData();
  formData.set("customerId", "customer-1");
  formData.set("cvuId", "cvu-1");
  formData.set("code", "123456");
  return formData;
}

function reactivateFormData(): FormData {
  const formData = new FormData();
  formData.set("customerId", "customer-1");
  formData.set("cvuId", "cvu-1");
  return formData;
}

describe("deactivateCvuAction maps the API codes to states", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("deactivates the CVU and refreshes the CVUs page", async () => {
    deactivateCvu.mockResolvedValue({});

    const state = await deactivateCvuAction({}, deactivateFormData());

    expect(deactivateCvu).toHaveBeenCalledWith("token", "customer-1", "cvu-1", "123456");
    expect(revalidatePath).toHaveBeenCalledWith("/customers/customer-1/cvus");
    expect(state).toEqual({ result: "deactivated" });
  });

  it.each([
    ["INVALID_TWO_FACTOR_CODE", 422],
    ["TOO_MANY_TWO_FACTOR_ATTEMPTS", 429],
    ["VALIDATION_ERROR", 422],
    ["CVU_ALREADY_INACTIVE", 409],
    ["CUSTOMER_DEACTIVATED", 409],
    ["CVU_NOT_FOUND", 404],
  ])("returns %s without refreshing", async (code, status) => {
    deactivateCvu.mockRejectedValue(new ApiError("API message", status, code));

    const state = await deactivateCvuAction({}, deactivateFormData());

    expect(state).toEqual({ result: code });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns a generic error for any other failure", async () => {
    deactivateCvu.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await deactivateCvuAction({}, deactivateFormData());

    expect(state).toEqual({ result: "error" });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("reactivateCvuAction maps the API codes to states", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("reactivates the CVU and refreshes the CVUs page", async () => {
    reactivateCvu.mockResolvedValue({});

    const state = await reactivateCvuAction({}, reactivateFormData());

    expect(reactivateCvu).toHaveBeenCalledWith("token", "customer-1", "cvu-1");
    expect(revalidatePath).toHaveBeenCalledWith("/customers/customer-1/cvus");
    expect(state).toEqual({ result: "reactivated" });
  });

  it.each([
    ["CVU_ALREADY_ACTIVE", 409],
    ["CUSTOMER_DEACTIVATED", 409],
    ["CVU_NOT_FOUND", 404],
  ])("returns %s without refreshing", async (code, status) => {
    reactivateCvu.mockRejectedValue(new ApiError("API message", status, code));

    const state = await reactivateCvuAction({}, reactivateFormData());

    expect(state).toEqual({ result: code });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns a generic error for any other failure", async () => {
    reactivateCvu.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await reactivateCvuAction({}, reactivateFormData());

    expect(state).toEqual({ result: "error" });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
