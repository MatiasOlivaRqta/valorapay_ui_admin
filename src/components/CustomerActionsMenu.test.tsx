import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CustomerActionsMenu } from "./CustomerActionsMenu";

function renderMenu(status: "active" | "pending" | "deactivated") {
  render(
    <CustomerActionsMenu
      customerId="customer-1"
      customerName="Acme"
      status={status}
      deactivateAction={async () => ({})}
      reactivateAction={async () => ({})}
      resendAction={async () => ({})}
    />,
  );
  return screen.getByRole("button", { name: "Customer actions" });
}

function openMenu(status: "active" | "pending" | "deactivated") {
  fireEvent.click(renderMenu(status));
  return within(screen.getByRole("menu"));
}

function itemNames(menu: ReturnType<typeof openMenu>) {
  return menu.getAllByRole("menuitem").map((item) => item.textContent?.trim());
}

describe("CustomerActionsMenu", () => {
  it("shows View and Deactivate for an active customer", () => {
    const menu = openMenu("active");

    expect(itemNames(menu)).toEqual(["View", "Deactivate customer…"]);
    expect(menu.getByRole("menuitem", { name: "View" })).toHaveAttribute("href", "/customers/customer-1/edit");
    expect(screen.getByRole("menu")).toHaveTextContent("Acme");
  });

  it("shows View and Resend verification email for a pending customer", () => {
    expect(itemNames(openMenu("pending"))).toEqual(["View", "Resend verification email"]);
  });

  it("shows View and Reactivate for a deactivated customer", () => {
    expect(itemNames(openMenu("deactivated"))).toEqual(["View", "Reactivate customer account"]);
  });

  it("shows the resend result after the menu closes", async () => {
    render(
      <CustomerActionsMenu
        customerId="customer-1"
        customerName="Acme"
        status="pending"
        deactivateAction={async () => ({})}
        reactivateAction={async () => ({})}
        resendAction={async () => ({ result: "sent" })}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Customer actions" }));

    fireEvent.click(screen.getByRole("menuitem", { name: "Resend verification email" }));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(await screen.findByRole("status")).toHaveTextContent("Verification email sent.");
  });

  it("closes on Escape and returns focus to the button", () => {
    const button = renderMenu("active");
    fireEvent.click(button);

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });
});
