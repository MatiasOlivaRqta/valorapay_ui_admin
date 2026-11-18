import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CvuActionsMenu } from "./CvuActionsMenu";

function renderMenu() {
  render(
    <CvuActionsMenu
      customerId="customer-1"
      cvuId="cvu-1"
      cvuNumber="0000123400000000000011"
      currentAlias="rio.mesa.nube"
      active
      aliasAction={async () => ({})}
      deactivateAction={async () => ({})}
      reactivateAction={async () => ({})}
      closeAction={async () => ({})}
    />,
  );
  return screen.getByRole("button", { name: "CVU actions" });
}

describe("CvuActionsMenu", () => {
  it("moves focus to the first menu item when opened", () => {
    fireEvent.click(renderMenu());

    expect(screen.getByRole("menuitem", { name: "Change alias" })).toHaveFocus();
  });

  it("shows the CVU alias and number in the menu header", () => {
    fireEvent.click(renderMenu());
    const menu = screen.getByRole("menu");

    expect(menu).toHaveTextContent("rio.mesa.nube");
    expect(menu).toHaveTextContent("0000123400000000000011");
  });

  it("moves focus between items with the arrow keys", () => {
    fireEvent.click(renderMenu());
    const menu = screen.getByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Deactivate" })).toHaveFocus();

    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Change alias" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to the button", () => {
    const button = renderMenu();
    fireEvent.click(button);

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it('opens the "Close CVU" dialog with the code input when "Close CVU" is chosen', () => {
    fireEvent.click(renderMenu());

    fireEvent.click(screen.getByRole("menuitem", { name: "Close CVU" }));

    expect(screen.getByRole("dialog", { name: "Close CVU" })).toBeInTheDocument();
    expect(screen.getAllByRole("textbox").length).toBeGreaterThan(0);
  });
});
