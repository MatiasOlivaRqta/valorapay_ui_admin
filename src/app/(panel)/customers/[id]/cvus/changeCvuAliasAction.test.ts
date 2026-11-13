import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { changeCvuAlias, revalidatePath } = vi.hoisted(() => ({ changeCvuAlias: vi.fn(), revalidatePath: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/cvus", () => ({ changeCvuAlias }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath }));

import { changeCvuAliasAction } from "./actions";

function aliasFormData(alias: string): FormData {
  const formData = new FormData();
  formData.set("customerId", "customer-1");
  formData.set("cvuId", "cvu-1");
  formData.set("alias", alias);
  return formData;
}

describe("changeCvuAliasAction maps the API codes to states", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("changes the alias and refreshes the CVUs page", async () => {
    changeCvuAlias.mockResolvedValue({});

    const state = await changeCvuAliasAction({}, aliasFormData("acme.nuevo"));

    expect(changeCvuAlias).toHaveBeenCalledWith("token", "customer-1", "cvu-1", "acme.nuevo");
    expect(revalidatePath).toHaveBeenCalledWith("/customers/customer-1/cvus");
    expect(state).toEqual({ result: "changed" });
  });

  it.each([
    ["ALIAS_ALREADY_TAKEN", 409],
    ["VALIDATION_ERROR", 422],
    ["CVU_NOT_FOUND", 404],
    ["BANK_UNAVAILABLE", 502],
  ])("returns %s without refreshing", async (code, status) => {
    changeCvuAlias.mockRejectedValue(new ApiError("API message", status, code));

    const state = await changeCvuAliasAction({}, aliasFormData("acme.nuevo"));

    expect(state).toEqual({ result: code });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("returns a generic error for any other failure", async () => {
    changeCvuAlias.mockRejectedValue(new ApiError("Internal error.", 500, "INTERNAL_ERROR"));

    const state = await changeCvuAliasAction({}, aliasFormData("acme.nuevo"));

    expect(state).toEqual({ result: "error" });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
