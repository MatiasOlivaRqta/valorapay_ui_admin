import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { withAdminSession } from "@/app/requireAdminSession";
import { ApiError } from "@/services/apiClient";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));
vi.mock("@/session/adminSession", () => ({
  readAdminSession: vi.fn(async () => "admin-token"),
}));

describe("withAdminSession", () => {
  beforeEach(() => {
    vi.mocked(redirect).mockClear();
  });

  it("redirects to login when the API reports an unauthenticated session", async () => {
    const request = vi.fn(async () => {
      throw new ApiError("Unauthenticated.", 401, "UNAUTHENTICATED");
    });

    await expect(withAdminSession(request)).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/login");
  });

  it("propagates any other error without redirecting", async () => {
    const apiFailure = new ApiError("Server error.", 500, "INTERNAL_ERROR");
    const request = vi.fn(async () => {
      throw apiFailure;
    });

    await expect(withAdminSession(request)).rejects.toBe(apiFailure);

    expect(redirect).not.toHaveBeenCalled();
  });
});
