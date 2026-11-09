import { afterEach, describe, expect, it, vi } from "vitest";

const { listCustomers } = vi.hoisted(() => ({ listCustomers: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/customers", () => ({ listCustomers }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn(), unstable_rethrow: vi.fn() }));

import { searchCustomersAction } from "./actions";

describe("searchCustomersAction", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns the id and email of the matching customers", async () => {
    listCustomers.mockResolvedValue({
      data: [
        { id: "customer-1", email: "ana@valorepay.test", first_name: "Ana" },
        { id: "customer-2", email: "anabel@valorepay.test", first_name: "Anabel" },
      ],
      meta: {},
    });

    const matches = await searchCustomersAction("ana");

    expect(listCustomers).toHaveBeenCalledWith("token", 1, { search: "ana" });
    expect(matches).toEqual([
      { id: "customer-1", email: "ana@valorepay.test" },
      { id: "customer-2", email: "anabel@valorepay.test" },
    ]);
  });

  it("searches only active customers when asked", async () => {
    listCustomers.mockResolvedValue({ data: [], meta: {} });

    await searchCustomersAction("ana", { activeOnly: true });

    expect(listCustomers).toHaveBeenCalledWith("token", 1, { search: "ana", active: "true" });
  });

  it("does not search with blank text", async () => {
    const matches = await searchCustomersAction("   ");

    expect(listCustomers).not.toHaveBeenCalled();
    expect(matches).toEqual([]);
  });
});
