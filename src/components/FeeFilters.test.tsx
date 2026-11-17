import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FeeFilters } from "./FeeFilters";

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

describe("FeeFilters", () => {
  beforeEach(() => {
    replace.mockClear();
    currentParams.value = "";
  });

  it.each([
    ["Type", "Withdrawal", "/fees?type=WDW"],
    ["Method", "QR", "/fees?method=qr"],
    ["Status", "Inactive", "/fees?active=false"],
    ["Status", "Active", "/fees?active=true"],
  ])("filters by %s = %s", (label, option, url) => {
    render(<FeeFilters />);

    choose(label, option);

    expect(replace).toHaveBeenCalledWith(url);
  });

  it("drops the page and keeps the customer and the other filters", () => {
    currentParams.value = "customer_id=customer-1&customer_email=ana%40valorepay.test&type=DEP&page=3";
    render(<FeeFilters />);

    choose("Method", "Card");

    expect(replace).toHaveBeenCalledWith("/fees?customer_id=customer-1&customer_email=ana%40valorepay.test&type=DEP&method=card");
  });

  it("removes a filter from the URL when All is chosen", () => {
    currentParams.value = "type=WDW&active=true";
    render(<FeeFilters />);

    choose("Type", "All");

    expect(replace).toHaveBeenCalledWith("/fees?active=true");
  });

  it("shows the current filters from the URL", () => {
    currentParams.value = "type=WDW&method=qr&active=false";
    render(<FeeFilters />);

    expect(screen.getByRole("combobox", { name: "Type" })).toHaveValue("WDW");
    expect(screen.getByRole("combobox", { name: "Method" })).toHaveValue("qr");
    expect(screen.getByRole("combobox", { name: "Status" })).toHaveValue("false");
  });

  it("shows the CVU filter and sets cvu_id in the URL", () => {
    currentParams.value = "type=DEP&page=2";
    render(
      <FeeFilters
        pathname="/customers/customer-1/fees"
        cvuOptions={[
          { value: "cvu-1", label: "0000123400000000000011" },
          { value: "cvu-2", label: "0000123400000000000022" },
        ]}
      />,
    );

    choose("CVU", "0000123400000000000022");

    expect(replace).toHaveBeenCalledWith("/customers/customer-1/fees?type=DEP&cvu_id=cvu-2");
  });

  it("does not show the CVU filter without CVU options", () => {
    render(<FeeFilters />);

    expect(screen.queryByRole("combobox", { name: "CVU" })).not.toBeInTheDocument();
  });
});
