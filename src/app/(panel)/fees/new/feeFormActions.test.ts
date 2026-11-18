import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { setCookie, createFee, redirect, revalidatePath } = vi.hoisted(() => ({ setCookie: vi.fn(), createFee: vi.fn(), redirect: vi.fn(), revalidatePath: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn(), cookies: async () => ({ set: setCookie }) }));
vi.mock("@/services/fees", () => ({ createFee }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect, unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { createFeeAction } from "./actions";

function feeFormData(percentage: string, fixedAmount: string): FormData {
  const formData = new FormData();
  formData.set("type", "DEP");
  formData.set("method", "cvu");
  formData.set("fee_percentage", percentage);
  formData.set("fee_fix", fixedAmount);
  return formData;
}

describe("createFeeAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    ["1.50", "10.00", 150, 1000],
    ["1.5", "10", 150, 1000],
    ["0", "0", 0, 0],
    ["100", "0.01", 10000, 1],
    ["0.07", "1234.56", 7, 123456],
  ])("sends %s%% and $%s as %i basis points and %i cents", async (percentage, fixedAmount, basisPoints, cents) => {
    createFee.mockResolvedValue({});

    await createFeeAction({}, feeFormData(percentage, fixedAmount));

    expect(createFee).toHaveBeenCalledWith("token", {
      type: "DEP",
      method: "cvu",
      fee_percentage: basisPoints,
      fee_fix: cents,
    });
  });

  it("goes back to the fees list with the created notice after saving", async () => {
    createFee.mockResolvedValue({});

    await createFeeAction({}, feeFormData("1.50", "10.00"));

    expect(revalidatePath).toHaveBeenCalledWith("/fees", "layout");
    expect(setCookie).toHaveBeenCalledWith("fee_notice", "created", expect.objectContaining({ maxAge: 10, path: "/" }));
    expect(redirect).toHaveBeenCalledWith("/fees");
  });

  it("does not redirect when the create fails", async () => {
    createFee.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await createFeeAction({}, feeFormData("1.50", "10.00"));

    expect(redirect).not.toHaveBeenCalled();
    expect(state.formError).toBe("Something went wrong. Please try again.");
    expect(state.values).toMatchObject({ fee_percentage: "1.50", fee_fix: "10.00" });
  });

  it.each([
    ["1.505", "fee_percentage"],
    ["abc", "fee_percentage"],
    ["-1", "fee_percentage"],
    ["", "fee_percentage"],
  ])("rejects the percentage %s without calling the API", async (percentage, field) => {
    const state = await createFeeAction({}, feeFormData(percentage, "10.00"));

    expect(createFee).not.toHaveBeenCalled();
    expect(state.fieldErrors?.[field]).toHaveLength(1);
    expect(state.values?.fee_percentage).toBe(percentage);
  });

  it("rejects a fixed amount above 999999.99", async () => {
    const state = await createFeeAction({}, feeFormData("1.50", "1000000.00"));

    expect(createFee).not.toHaveBeenCalled();
    expect(state.fieldErrors?.fee_fix).toEqual(["Enter an amount between 0 and 999999.99 with up to 2 decimals."]);
  });

  it.each([["10.001"], ["-5"], ["ten"], [""]])("rejects the fixed amount %s without calling the API", async (fixedAmount) => {
    const state = await createFeeAction({}, feeFormData("1.50", fixedAmount));

    expect(createFee).not.toHaveBeenCalled();
    expect(state.fieldErrors?.fee_fix).toHaveLength(1);
  });

  it("shows ACTIVE_FEE_ALREADY_EXISTS as a form error and keeps the values", async () => {
    createFee.mockRejectedValue(new ApiError("An active fee already exists for this type and method.", 409, "ACTIVE_FEE_ALREADY_EXISTS"));

    const state = await createFeeAction({}, feeFormData("1.50", "10.00"));

    expect(state.formError).toBe("An active default fee already exists for this type and method.");
    expect(state.values).toMatchObject({ type: "DEP", method: "cvu", fee_percentage: "1.50", fee_fix: "10.00" });
  });

  it("shows the API field errors on VALIDATION_ERROR", async () => {
    createFee.mockRejectedValue(
      new ApiError("The given data was invalid.", 422, "VALIDATION_ERROR", { method: ["The selected method is invalid."] }),
    );

    const state = await createFeeAction({}, feeFormData("1.50", "10.00"));

    expect(state.fieldErrors).toEqual({ method: ["The selected method is invalid."] });
  });

  it("sends the customer id when a customer was picked", async () => {
    createFee.mockResolvedValue({});
    const formData = feeFormData("1.50", "10.00");
    formData.set("customer_id", "0198f1a2-7c3e-7b4d-9a1b-2c3d4e5f6a7b");

    await createFeeAction({}, formData);

    expect(createFee).toHaveBeenCalledWith("token", expect.objectContaining({ customer_id: "0198f1a2-7c3e-7b4d-9a1b-2c3d4e5f6a7b" }));
  });

  it("omits the customer id when it is empty", async () => {
    createFee.mockResolvedValue({});
    const formData = feeFormData("1.50", "10.00");
    formData.set("customer_id", "");

    await createFeeAction({}, formData);

    expect(createFee.mock.calls[0][1]).not.toHaveProperty("customer_id");
  });

  it("shows CUSTOMER_NOT_ELIGIBLE as a customer field error and keeps the values", async () => {
    createFee.mockRejectedValue(new ApiError("The customer cannot receive new fees.", 422, "CUSTOMER_NOT_ELIGIBLE"));
    const formData = feeFormData("1.50", "10.00");
    formData.set("customer_id", "customer-1");
    formData.set("customer_email", "ana@valorepay.test");

    const state = await createFeeAction({}, formData);

    expect(state.fieldErrors?.customer_id).toEqual(["This customer cannot receive new fees."]);
    expect(state.values).toMatchObject({ customer_id: "customer-1", customer_email: "ana@valorepay.test" });
  });

  it("shows a generic error for any other failure", async () => {
    createFee.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await createFeeAction({}, feeFormData("1.50", "10.00"));

    expect(state.formError).toBe("Something went wrong. Please try again.");
  });

  it("sends the picked account", async () => {
    createFee.mockResolvedValue({});
    const formData = feeFormData("1.50", "10.00");
    formData.set("customer_id", "customer-1");
    formData.set("cvu_id", "cvu-1");

    await createFeeAction({}, formData);

    expect(createFee.mock.calls[0][1]).toMatchObject({ customer_id: "customer-1", cvu_id: "cvu-1" });
  });

  it("shows CVU_NOT_AVAILABLE_FOR_FEE as an account field error and keeps the values", async () => {
    createFee.mockRejectedValue(new ApiError("The account cannot receive new fees.", 422, "CVU_NOT_AVAILABLE_FOR_FEE"));
    const formData = feeFormData("1.50", "10.00");
    formData.set("customer_id", "customer-1");
    formData.set("customer_email", "ana@valorepay.test");
    formData.set("cvu_id", "cvu-1");

    const state = await createFeeAction({}, formData);

    expect(state.fieldErrors?.cvu_id).toEqual(["This account cannot receive new fees."]);
    expect(state.values).toMatchObject({ customer_id: "customer-1", cvu_id: "cvu-1" });
  });
});
