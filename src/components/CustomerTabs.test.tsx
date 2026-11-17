import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerTabs } from "./CustomerTabs";

const navigation = vi.hoisted(() => ({ pathname: "/customers/customer-1/cvus" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
}));

describe("CustomerTabs", () => {
  beforeEach(() => {
    navigation.pathname = "/customers/customer-1/cvus";
  });

  it("marks the current tab and links Details and CVUs", () => {
    render(<CustomerTabs customerId="customer-1" />);

    const details = screen.getByRole("link", { name: "Details" });
    const cvus = screen.getByRole("link", { name: "CVUs" });
    expect(details).toHaveAttribute("href", "/customers/customer-1/edit");
    expect(cvus).toHaveAttribute("href", "/customers/customer-1/cvus");
    expect(cvus).toHaveAttribute("aria-current", "page");
    expect(details).not.toHaveAttribute("aria-current");
  });

  it("marks Details as current on the edit page", () => {
    navigation.pathname = "/customers/customer-1/edit";

    render(<CustomerTabs customerId="customer-1" />);

    expect(screen.getByRole("link", { name: "Details" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "CVUs" })).not.toHaveAttribute("aria-current");
  });

  it("shows the Fees tab and marks it current", () => {
    navigation.pathname = "/customers/customer-1/fees";

    render(<CustomerTabs customerId="customer-1" />);

    const fees = screen.getByRole("link", { name: "Fees" });
    expect(fees).toHaveAttribute("href", "/customers/customer-1/fees");
    expect(fees).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "CVUs" })).not.toHaveAttribute("aria-current");
  });
});
