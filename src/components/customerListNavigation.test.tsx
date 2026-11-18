import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerFilters } from "./CustomerFilters";
import { CustomerSearch } from "./CustomerSearch";
import { resetCustomerListNavigation } from "./customerListNavigation";

const replace = vi.hoisted(() => vi.fn());
const currentParams = vi.hoisted(() => ({ value: "" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(currentParams.value),
}));

function choose(label: string, option: string) {
  fireEvent.click(screen.getByRole("combobox", { name: label }));
  fireEvent.click(screen.getByRole("option", { name: option }));
}

function controls() {
  return (
    <>
      <CustomerSearch />
      <CustomerFilters />
    </>
  );
}

describe("customer list navigation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    replace.mockClear();
    currentParams.value = "";
    resetCustomerListNavigation();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps the first filter when the second changes before the URL updates", () => {
    render(controls());

    choose("Status", "Deactivated");
    choose("Transfers", "No");

    expect(replace).toHaveBeenLastCalledWith("/customers?transfer=false&status=deactivated");
  });

  it("keeps a search in flight when a filter changes", () => {
    render(controls());

    fireEvent.change(screen.getByRole("searchbox", { name: "Search customers" }), {
      target: { value: "ana" },
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    choose("Transfers", "No");

    expect(replace).toHaveBeenLastCalledWith("/customers?search=ana&transfer=false");
  });

  it("keeps a filter in flight when the debounced search fires", () => {
    render(controls());

    fireEvent.change(screen.getByRole("searchbox", { name: "Search customers" }), {
      target: { value: "ana" },
    });
    choose("Status", "Deactivated");
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replace).toHaveBeenLastCalledWith("/customers?search=ana&status=deactivated");
  });

  it("uses the URL again once the navigation finished", () => {
    const { rerender } = render(controls());

    choose("Status", "Deactivated");
    currentParams.value = "transfer=true";
    rerender(controls());
    choose("Status", "Pending");

    expect(replace).toHaveBeenLastCalledWith("/customers?transfer=true&status=pending");
  });
});
