import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerSearch } from "./CustomerSearch";
import { resetCustomerListNavigation } from "./customerListNavigation";

const replace = vi.hoisted(() => vi.fn());
const currentParams = vi.hoisted(() => ({ value: "" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(currentParams.value),
}));

function type(text: string) {
  fireEvent.change(screen.getByRole("searchbox", { name: "Search customers" }), {
    target: { value: text },
  });
}

describe("CustomerSearch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    replace.mockClear();
    currentParams.value = "";
    resetCustomerListNavigation();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits 300 ms after the last keystroke before navigating", () => {
    render(<CustomerSearch />);

    type("an");
    act(() => {
      vi.advanceTimersByTime(299);
    });
    type("ana");
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(replace).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("/customers?search=ana");
  });

  it("goes back to the first page when the text changes", () => {
    currentParams.value = "search=ana&page=3";
    render(<CustomerSearch />);

    type("anab");
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replace).toHaveBeenCalledWith("/customers?search=anab");
  });

  it("removes the search from the URL when the text is cleared", () => {
    currentParams.value = "search=ana";
    render(<CustomerSearch />);

    type("");
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replace).toHaveBeenCalledWith("/customers");
  });

  it("shows the search of the URL when it changes", () => {
    currentParams.value = "search=ana";
    const { rerender } = render(<CustomerSearch />);

    currentParams.value = "";
    rerender(<CustomerSearch />);

    expect(screen.getByRole("searchbox", { name: "Search customers" })).toHaveValue("");
  });

  it("keeps the typed text when the URL changes during the debounce", () => {
    const { rerender } = render(<CustomerSearch />);

    type("ale");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    type("alex");
    currentParams.value = "search=ale";
    rerender(<CustomerSearch />);

    expect(screen.getByRole("searchbox", { name: "Search customers" })).toHaveValue("alex");
  });

  it("keeps the filters and drops the page when the text changes", () => {
    currentParams.value = "status=deactivated&transfer=false&page=3";
    render(<CustomerSearch />);

    type("ana");
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replace).toHaveBeenCalledWith("/customers?search=ana&transfer=false&status=deactivated");
  });

  it("keeps the filters when the text is cleared", () => {
    currentParams.value = "search=ana&transfer=false&status=deactivated";
    render(<CustomerSearch />);

    type("");
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(replace).toHaveBeenCalledWith("/customers?transfer=false&status=deactivated");
  });
});
