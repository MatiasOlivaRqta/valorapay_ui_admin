import { afterEach, describe, expect, it, vi } from "vitest";

const { listCustomerCvus } = vi.hoisted(() => ({ listCustomerCvus: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/customers", () => ({ listCustomers: vi.fn() }));
vi.mock("@/services/cvus", () => ({ listCustomerCvus }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));

import { searchCustomerActiveCvusAction } from "./actions";

describe("searchCustomerActiveCvusAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("searches the customer's active CVUs by text", async () => {
    listCustomerCvus.mockResolvedValue({
      data: [
        { id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa", provider: "A", active: true },
        { id: "cvu-2", cvu: "0000123400000000000012", alias: null, provider: "B", active: true },
      ],
      meta: {},
    });

    const matches = await searchCustomerActiveCvusAction("customer-1", " 0011 ");

    expect(listCustomerCvus).toHaveBeenCalledWith("token", "customer-1", 1, { search: "0011", active: "true" });
    expect(matches).toEqual([
      { id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa" },
      { id: "cvu-2", cvu: "0000123400000000000012", alias: null },
    ]);
  });

  it("returns the first page of active CVUs when the text is empty", async () => {
    listCustomerCvus.mockResolvedValue({
      data: [{ id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa", provider: "A", active: true }],
      meta: {},
    });

    const matches = await searchCustomerActiveCvusAction("customer-1", "  ");

    expect(listCustomerCvus).toHaveBeenCalledWith("token", "customer-1", 1, { active: "true" });
    expect(matches).toEqual([{ id: "cvu-1", cvu: "0000123400000000000011", alias: "ana.casa" }]);
  });
});
