import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { openCustomerCvu, revalidatePath } = vi.hoisted(() => ({ openCustomerCvu: vi.fn(), revalidatePath: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/cvus", () => ({ openCustomerCvu }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { openCvuAction } from "./actions";

function cvuFormData(alias: string): FormData {
  const formData = new FormData();
  formData.set("customerId", "customer-1");
  formData.set("alias", alias);
  return formData;
}

describe("openCvuAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    ["acme.pagos", "acme.pagos"],
    ["", null],
  ])("opens the CVU with alias %j and refreshes the CVUs page", async (alias, expectedAlias) => {
    openCustomerCvu.mockResolvedValue({});

    const state = await openCvuAction({}, cvuFormData(alias));

    expect(openCustomerCvu).toHaveBeenCalledWith("token", "customer-1", expectedAlias);
    expect(revalidatePath).toHaveBeenCalledWith("/customers/customer-1/cvus");
    expect(state).toEqual({ result: "created" });
  });

  it.each([
    ["ALIAS_ALREADY_TAKEN", 409],
    ["VALIDATION_ERROR", 422],
    ["CUSTOMER_NOT_ACTIVE", 409],
    ["CUSTOMER_WITHOUT_TAX_ID", 409],
    ["CUSTOMER_NOT_FOUND", 404],
    ["BANK_UNAVAILABLE", 502],
  ])("returns %s without refreshing", async (code, status) => {
    openCustomerCvu.mockRejectedValue(new ApiError("API message", status, code));

    const state = await openCvuAction({}, cvuFormData("acme.pagos"));

    expect(state).toEqual({ result: code });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns a generic error for any other failure", async () => {
    openCustomerCvu.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await openCvuAction({}, cvuFormData("acme.pagos"));

    expect(state).toEqual({ result: "error" });
  });
});
