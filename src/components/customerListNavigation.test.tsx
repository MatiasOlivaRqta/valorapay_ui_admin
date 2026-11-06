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

function choose(label: string, value: string) {
  fireEvent.change(screen.getByRole("combobox", { name: label }), { target: { value } });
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

    choose("Deleted", "only");
    choose("Transfers", "false");

    expect(replace).toHaveBeenLastCalledWith("/customers?deleted=only&transfer=false");
  });

  it("keeps a search in flight when a filter changes", () => {
    render(controls());

    fireEvent.change(screen.getByRole("searchbox", { name: "Search customers" }), {
      target: { value: "ana" },
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    choose("Transfers", "false");

    expect(replace).toHaveBeenLastCalledWith("/customers?search=ana&transfer=false");
  });

  it("keeps a filter in flight when the debounced search fires", () => {
    render(controls());

    fireEvent.change(screen.getByRole("searchbox", { name: "Search customers" }), {
      target: { value: "ana" },
    });
    choose("Deleted", "only");
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replace).toHaveBeenLastCalledWith("/customers?search=ana&deleted=only");
  });

  it("uses the URL again once the navigation finished", () => {
    const { rerender } = render(controls());

    choose("Deleted", "only");
    currentParams.value = "transfer=true";
    rerender(controls());
    choose("Deleted", "with");

    expect(replace).toHaveBeenLastCalledWith("/customers?deleted=with&transfer=true");
  });
});
