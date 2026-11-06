import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerFilters } from "./CustomerFilters";
import { resetCustomerListNavigation } from "./customerListNavigation";

const replace = vi.hoisted(() => vi.fn());
const currentParams = vi.hoisted(() => ({ value: "" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(currentParams.value),
}));

function choose(label: string, option: string) {
  const select = screen.getByRole("combobox", { name: label });
  const value = within(select).getByRole<HTMLOptionElement>("option", { name: option }).value;
  fireEvent.change(select, { target: { value } });
}

describe("CustomerFilters", () => {
  beforeEach(() => {
    replace.mockClear();
    currentParams.value = "";
    resetCustomerListNavigation();
  });

  it("adds the chosen filter and drops the page", () => {
    currentParams.value = "page=3";
    render(<CustomerFilters />);

    choose("Deleted", "Deleted");

    expect(replace).toHaveBeenCalledWith("/customers?deleted=only");
  });

  it("keeps the search and the other filter", () => {
    currentParams.value = "search=ana&transfer=false&page=2";
    render(<CustomerFilters />);

    choose("Deleted", "Deleted");

    expect(replace).toHaveBeenCalledWith("/customers?search=ana&deleted=only&transfer=false");
  });

  it("removes the deleted filter from the URL when its default is chosen", () => {
    currentParams.value = "deleted=only&transfer=true";
    render(<CustomerFilters />);

    choose("Deleted", "Not deleted");

    expect(replace).toHaveBeenCalledWith("/customers?transfer=true");
  });

  it("removes the transfers filter from the URL when its default is chosen", () => {
    currentParams.value = "transfer=true";
    render(<CustomerFilters />);

    choose("Transfers", "All");

    expect(replace).toHaveBeenCalledWith("/customers");
  });

  it("applies the status filter, keeps the others and drops the page", () => {
    currentParams.value = "search=ana&transfer=false&page=2";
    render(<CustomerFilters />);

    choose("Status", "Inactive");

    expect(replace).toHaveBeenCalledWith("/customers?search=ana&transfer=false&active=false");
  });

  it("removes the status filter from the URL when All is chosen", () => {
    currentParams.value = "active=false";
    render(<CustomerFilters />);

    choose("Status", "All");

    expect(replace).toHaveBeenCalledWith("/customers");
  });
});
