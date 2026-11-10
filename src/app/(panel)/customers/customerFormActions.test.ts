import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/services/apiClient";

const { createCustomer, updateCustomer, redirect } = vi.hoisted(() => ({
  createCustomer: vi.fn(),
  updateCustomer: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/services/customers", () => ({ createCustomer, updateCustomer }));
vi.mock("@/app/requireAdminSession", () => ({
  withAdminSession: (callback: (token: string) => Promise<unknown>) => callback("token"),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect, unstable_rethrow: vi.fn() }));

import { createCustomerAction } from "./new/actions";
import { updateCustomerAction } from "./[id]/edit/actions";

function minorFormData(): FormData {
  const formData = new FormData();
  formData.set("customer_id", "customer-1");
  formData.set("type", "C");
  formData.set("email", "alex@example.com");
  formData.set("first_name", "Alex");
  formData.set("last_name", "Garcia");
  formData.set("dob", "2008-11-09");
  formData.set("gender", "not_specified");
  return formData;
}

const underageError = new ApiError("The customer must be at least 18 years old.", 422, "CUSTOMER_UNDERAGE");
const expectedState = {
  fieldErrors: { dob: ["The customer must be at least 18 years old."] },
};

describe("CUSTOMER_UNDERAGE in the customer form actions", () => {
  beforeEach(() => {
    createCustomer.mockRejectedValue(underageError);
    updateCustomer.mockRejectedValue(underageError);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows the age error on the date of birth when creating", async () => {
    const state = await createCustomerAction({}, minorFormData());

    expect(state).toMatchObject(expectedState);
    expect(state.values?.dob).toBe("2008-11-09");
  });

  it("shows the age error on the date of birth when editing", async () => {
    const state = await updateCustomerAction({}, minorFormData());

    expect(state).toMatchObject(expectedState);
    expect(state.values?.dob).toBe("2008-11-09");
  });
});

describe("the edit action and the confirmation email", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("goes back to the list with the email notice when the confirmation link was sent", async () => {
    updateCustomer.mockResolvedValue({ confirmation_link_sent: true });

    await updateCustomerAction({}, minorFormData());

    expect(redirect).toHaveBeenCalledWith("/customers?email=changed");
  });

  it("goes back to the list without notice when no confirmation link was sent", async () => {
    updateCustomer.mockResolvedValue({ confirmation_link_sent: false });

    await updateCustomerAction({}, minorFormData());

    expect(redirect).toHaveBeenCalledWith("/customers");
  });

  it("shows the delivery error and keeps what the admin typed", async () => {
    updateCustomer.mockRejectedValue(new ApiError("The email could not be sent. Please try again.", 503, "EMAIL_DELIVERY_FAILED"));

    const state = await updateCustomerAction({}, minorFormData());

    expect(state.formError).toBe("The confirmation email could not be sent. Please try again.");
    expect(state.values?.email).toBe("alex@example.com");
    expect(redirect).not.toHaveBeenCalled();
  });
});
