import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionsMenu } from "./ActionsMenu";

function renderMenu() {
  render(
    <div>
      <p>Outside</p>
      <ActionsMenu label="Row actions" header={<p>Header</p>}>
        <div role="group">
          <button type="button" role="menuitem" tabIndex={-1}>First</button>
          <button type="button" role="menuitem" tabIndex={-1}>Second</button>
        </div>
      </ActionsMenu>
    </div>,
  );
  return screen.getByRole("button", { name: "Row actions" });
}

describe("ActionsMenu", () => {
  it("moves focus to the first item when opened", () => {
    fireEvent.click(renderMenu());

    expect(screen.getByRole("menu", { name: "Row actions" })).toHaveTextContent("Header");
    expect(screen.getByRole("menuitem", { name: "First" })).toHaveFocus();
  });

  it("moves focus between items with the arrow keys", () => {
    fireEvent.click(renderMenu());
    const menu = screen.getByRole("menu");

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Second" })).toHaveFocus();

    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "First" })).toHaveFocus();

    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Second" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to the button", () => {
    const button = renderMenu();
    fireEvent.click(button);

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("closes when clicking outside", () => {
    const button = renderMenu();
    fireEvent.click(button);

    fireEvent.click(screen.getByText("Outside"));

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
  });
});
