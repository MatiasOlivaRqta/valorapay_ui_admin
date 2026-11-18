import { fireEvent, render, screen } from "@testing-library/react";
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
  fireEvent.click(screen.getByRole("combobox", { name: label }));
  fireEvent.click(screen.getByRole("option", { name: option }));
}

describe("CustomerFilters", () => {
  beforeEach(() => {
    replace.mockClear();
    currentParams.value = "";
    resetCustomerListNavigation();
  });

  it("shows a single Status filter with All, Active, Pending and Deactivated", () => {
    render(<CustomerFilters />);

    fireEvent.click(screen.getByRole("combobox", { name: "Status" }));
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["All", "Active", "Pending", "Deactivated"]);
    expect(screen.queryByRole("combobox", { name: "Deleted" })).not.toBeInTheDocument();
  });

  it("applies the status filter, keeps the others and drops the page", () => {
    currentParams.value = "search=ana&transfer=false&page=2";
    render(<CustomerFilters />);

    choose("Status", "Deactivated");

    expect(replace).toHaveBeenCalledWith("/customers?search=ana&transfer=false&status=deactivated");
  });

  it("filters pending customers with status=pending", () => {
    render(<CustomerFilters />);

    choose("Status", "Pending");

    expect(replace).toHaveBeenCalledWith("/customers?status=pending");
  });

  it("removes the status filter from the URL when All is chosen", () => {
    currentParams.value = "status=active&transfer=true";
    render(<CustomerFilters />);

    choose("Status", "All");

    expect(replace).toHaveBeenCalledWith("/customers?transfer=true");
  });

  it("removes the transfers filter from the URL when its default is chosen", () => {
    currentParams.value = "transfer=true";
    render(<CustomerFilters />);

    choose("Transfers", "All");

    expect(replace).toHaveBeenCalledWith("/customers");
  });
});
