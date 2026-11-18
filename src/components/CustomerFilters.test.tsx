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

  it("shows a single Status filter with All, Active, Pending and Deactivated", () => {
    render(<CustomerFilters />);

    const status = screen.getByRole("combobox", { name: "Status" });
    expect(within(status).getAllByRole("option").map((option) => option.textContent)).toEqual(["All", "Active", "Pending", "Deactivated"]);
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
