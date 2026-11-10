import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconButton } from "./IconButton";

const ICON = <svg aria-hidden="true" />;

describe("IconButton", () => {
  it("is a button named by its label without href", () => {
    render(<IconButton label="Edit" icon={ICON} />);

    expect(screen.getByRole("button", { name: "Edit" })).toHaveAttribute("title", "Edit");
  });

  it("is a link named by its label with href", () => {
    render(<IconButton label="Edit" icon={ICON} href="/fees/fee-1/edit" />);

    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/fees/fee-1/edit");
  });
});
