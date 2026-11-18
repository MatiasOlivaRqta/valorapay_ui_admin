import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeeActionsMenu } from "./FeeActionsMenu";

function openMenu(active: boolean) {
  render(<FeeActionsMenu feeId="fee-1" title="Deposit · CVU" active={active} reactivateAction={async () => ({})} deactivateAction={async () => ({})} />);
  fireEvent.click(screen.getByRole("button", { name: "Fee actions" }));
  return within(screen.getByRole("menu"));
}

describe("FeeActionsMenu", () => {
  it("shows View linking to the edit page and Deactivate fee for an active fee", () => {
    const menu = openMenu(true);

    expect(screen.getByRole("menu")).toHaveTextContent("Deposit · CVU");
    expect(menu.getAllByRole("menuitem").map((item) => item.textContent?.trim())).toEqual(["View", "Deactivate fee"]);
    expect(menu.getByRole("menuitem", { name: "View" })).toHaveAttribute("href", "/fees/fee-1/edit");
  });

  it("shows Reactivate fee for an inactive fee that can be reactivated", () => {
    const menu = openMenu(false);

    expect(menu.getAllByRole("menuitem").map((item) => item.textContent?.trim())).toEqual(["Reactivate fee"]);
  });
});
