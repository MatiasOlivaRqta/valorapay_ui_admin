import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CvuFilters } from "./CvuFilters";
import { resetCustomerListNavigation } from "./customerListNavigation";

const replace = vi.hoisted(() => vi.fn());
const currentParams = vi.hoisted(() => ({ value: "" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(currentParams.value),
}));

describe("CvuFilters", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    replace.mockClear();
    currentParams.value = "";
    resetCustomerListNavigation();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("debounces the search and replaces the URL keeping the status and dropping the page", () => {
    currentParams.value = "active=false&page=3";
    render(<CvuFilters customerId="customer-1" />);

    fireEvent.change(screen.getByRole("searchbox", { name: "Search CVUs" }), { target: { value: "mesa" } });
    act(() => vi.advanceTimersByTime(299));
    expect(replace).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));

    expect(replace).toHaveBeenCalledWith("/customers/customer-1/cvus?search=mesa&active=false");
  });

  it("picking Inactive keeps the current search", () => {
    currentParams.value = "search=mesa&page=2";
    render(<CvuFilters customerId="customer-1" />);

    const group = screen.getByRole("group", { name: "Status" });
    fireEvent.click(within(group).getByRole("button", { name: "Inactive" }));

    expect(replace).toHaveBeenCalledWith("/customers/customer-1/cvus?search=mesa&active=false");
  });

  it("marks the status from the URL as pressed", () => {
    currentParams.value = "active=true";
    render(<CvuFilters customerId="customer-1" />);

    const group = screen.getByRole("group", { name: "Status" });

    expect(within(group).getByRole("button", { name: "Active" })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
  });
});
