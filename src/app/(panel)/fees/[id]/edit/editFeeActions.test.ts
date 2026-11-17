import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { updateFee, redirect, revalidatePath } = vi.hoisted(() => ({ updateFee: vi.fn(), redirect: vi.fn(), revalidatePath: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/fees", () => ({ updateFee }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect, unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { updateFeeAction } from "./actions";

function editFormData(percentage: string, fixedAmount: string, code = "123456"): FormData {
  const formData = new FormData();
  formData.set("fee_percentage", percentage);
  formData.set("fee_fix", fixedAmount);
  formData.set("code", code);
  return formData;
}

describe("updateFeeAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    ["2.75", "0.50", 275, 50],
    ["1.5", "10", 150, 1000],
    ["0", "0", 0, 0],
    ["100", "1234.56", 10000, 123456],
  ])("sends %s%% and $%s as %i basis points and %i cents with the code", async (percentage, fixedAmount, basisPoints, cents) => {
    updateFee.mockResolvedValue({});

    await updateFeeAction("fee-1", {}, editFormData(percentage, fixedAmount));

    expect(updateFee).toHaveBeenCalledWith("token", "fee-1", {
      fee_percentage: basisPoints,
      fee_fix: cents,
      code: "123456",
    });
  });

  it("refreshes the cached fee pages after saving so the edit page shows the new values", async () => {
    updateFee.mockResolvedValue({});

    await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50"));

    expect(revalidatePath).toHaveBeenCalledWith("/fees", "layout");
  });

  it("does not refresh the cache when the save fails", async () => {
    updateFee.mockRejectedValue(new ApiError("Invalid two-factor code.", 422, "INVALID_TWO_FACTOR_CODE"));

    await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50", "000000"));

    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("goes back to the fees list after saving", async () => {
    updateFee.mockResolvedValue({});

    await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50"));

    expect(redirect).toHaveBeenCalledWith("/fees");
  });

  it.each([["1.505"], ["abc"], ["-1"], ["100.01"], [""]])("rejects the percentage %s without calling the API", async (percentage) => {
    const state = await updateFeeAction("fee-1", {}, editFormData(percentage, "0.50"));

    expect(updateFee).not.toHaveBeenCalled();
    expect(state.fieldErrors?.fee_percentage).toHaveLength(1);
  });

  it("rejects a fixed amount above 999999.99", async () => {
    const state = await updateFeeAction("fee-1", {}, editFormData("2.75", "1000000.00"));

    expect(updateFee).not.toHaveBeenCalled();
    expect(state.fieldErrors?.fee_fix).toEqual(["Enter an amount between 0 and 999999.99 with up to 2 decimals."]);
  });

  it.each([["10.001"], ["-5"], [""]])("rejects the fixed amount %s without calling the API", async (fixedAmount) => {
    const state = await updateFeeAction("fee-1", {}, editFormData("2.75", fixedAmount));

    expect(updateFee).not.toHaveBeenCalled();
    expect(state.fieldErrors?.fee_fix).toHaveLength(1);
  });

  it("shows INVALID_TWO_FACTOR_CODE on the code field and keeps the values", async () => {
    updateFee.mockRejectedValue(new ApiError("Invalid two-factor code.", 422, "INVALID_TWO_FACTOR_CODE"));

    const state = await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50", "000000"));

    expect(state.fieldErrors?.code).toEqual(["The code is not valid. Try again."]);
    expect(state.values).toMatchObject({ fee_percentage: "2.75", fee_fix: "0.50" });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("shows TOO_MANY_TWO_FACTOR_ATTEMPTS as a form error", async () => {
    updateFee.mockRejectedValue(new ApiError("Too many wrong codes. Try again later.", 429, "TOO_MANY_TWO_FACTOR_ATTEMPTS"));

    const state = await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50"));

    expect(state.formError).toBe("Too many wrong codes. Try again in a few minutes.");
  });

  it("shows FEE_NOT_ACTIVE as a form error", async () => {
    updateFee.mockRejectedValue(new ApiError("Only active fees can be edited.", 409, "FEE_NOT_ACTIVE"));

    const state = await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50"));

    expect(state.formError).toBe("This fee is no longer active and can't be edited.");
  });

  it("shows the API field errors on VALIDATION_ERROR", async () => {
    updateFee.mockRejectedValue(
      new ApiError("The given data was invalid.", 422, "VALIDATION_ERROR", { code: ["The code field must be 6 digits."] }),
    );

    const state = await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50"));

    expect(state.fieldErrors).toEqual({ code: ["The code field must be 6 digits."] });
  });

  it("shows a generic error for any other failure", async () => {
    updateFee.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await updateFeeAction("fee-1", {}, editFormData("2.75", "0.50"));

    expect(state.formError).toBe("Something went wrong. Please try again.");
  });
});
