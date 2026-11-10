import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PanelSidebar } from "./PanelSidebar";

const currentPath = vi.hoisted(() => ({ value: "/customers" }));

vi.mock("next/navigation", () => ({
  usePathname: () => currentPath.value,
}));

const logOutAction = vi.fn(async () => ({}));

function renderSidebar() {
  render(<PanelSidebar email="admin@valorepay.test" logOutAction={logOutAction} />);
}

describe("PanelSidebar", () => {
  beforeEach(() => {
    currentPath.value = "/customers";
  });

  it("renders Customers and Fees links with accessible names", () => {
    renderSidebar();

    expect(screen.getByRole("link", { name: "Customers" })).toHaveAttribute("href", "/customers");
    expect(screen.getByRole("link", { name: "Fees" })).toHaveAttribute("href", "/fees");
  });

  it('marks the current section with aria-current="page"', () => {
    currentPath.value = "/fees/new";
    renderSidebar();

    expect(screen.getByRole("link", { name: "Fees" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Customers" })).not.toHaveAttribute("aria-current");
  });

  it("shows the admin email and the log out button", () => {
    renderSidebar();

    expect(screen.getByText("admin@valorepay.test")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("menu button toggles aria-expanded and the menu visibility", () => {
    renderSidebar();

    const openButton = screen.getByRole("button", { name: "Open menu" });
    expect(openButton).toHaveAttribute("aria-expanded", "false");
    const menuId = openButton.getAttribute("aria-controls");
    expect(menuId).toBeTruthy();
    expect(document.getElementById(menuId as string)).toContainElement(
      screen.getByRole("link", { name: "Customers" }),
    );

    fireEvent.click(openButton);

    const closeButton = screen.getByRole("button", { name: "Close menu" });
    expect(closeButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(closeButton);

    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });
});
