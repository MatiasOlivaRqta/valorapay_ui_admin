import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { deactivateFee, redirect, revalidatePath } = vi.hoisted(() => ({
  deactivateFee: vi.fn(),
  redirect: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/fees", () => ({ deactivateFee, updateFee: vi.fn() }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect, unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { deactivateFeeAction } from "./actions";

function codeFormData(code = "123456"): FormData {
  const formData = new FormData();
  formData.set("code", code);
  return formData;
}

describe("deactivateFeeAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("deactivates with the code, refreshes the fee pages and goes back to the list", async () => {
    deactivateFee.mockResolvedValue({});

    await deactivateFeeAction("fee-1", {}, codeFormData());

    expect(deactivateFee).toHaveBeenCalledWith("token", "fee-1", { code: "123456" });
    expect(revalidatePath).toHaveBeenCalledWith("/fees", "layout");
    expect(redirect).toHaveBeenCalledWith("/fees");
  });

  it("shows INVALID_TWO_FACTOR_CODE on the code field without refreshing", async () => {
    deactivateFee.mockRejectedValue(new ApiError("Invalid two-factor code.", 422, "INVALID_TWO_FACTOR_CODE"));

    const state = await deactivateFeeAction("fee-1", {}, codeFormData("000000"));

    expect(state.fieldErrors?.code).toEqual(["The code is not valid. Try again."]);
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it.each([
    ["TOO_MANY_TWO_FACTOR_ATTEMPTS", 429, "Too many wrong codes. Try again in a few minutes."],
    ["FEE_ALREADY_INACTIVE", 409, "This fee is already inactive."],
    ["INTERNAL_ERROR", 500, "Something went wrong. Please try again."],
  ])("shows %s as a form error", async (code, status, message) => {
    deactivateFee.mockRejectedValue(new ApiError("API message", status, code));

    const state = await deactivateFeeAction("fee-1", {}, codeFormData());

    expect(state.formError).toBe(message);
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("shows the API field errors on VALIDATION_ERROR", async () => {
    deactivateFee.mockRejectedValue(
      new ApiError("The given data was invalid.", 422, "VALIDATION_ERROR", { code: ["The code field must be 6 digits."] }),
    );

    const state = await deactivateFeeAction("fee-1", {}, codeFormData("12"));

    expect(state.fieldErrors).toEqual({ code: ["The code field must be 6 digits."] });
  });
});
