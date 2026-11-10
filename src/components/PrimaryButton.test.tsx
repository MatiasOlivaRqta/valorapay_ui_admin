import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PrimaryButton } from "./PrimaryButton";

describe("PrimaryButton", () => {
  it("shows the pending label and is disabled and busy while pending", () => {
    render(
      <PrimaryButton type="submit" pending pendingLabel="Signing in…">
        Sign in
      </PrimaryButton>,
    );

    const button = screen.getByRole("button", { name: "Signing in…" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("shows its label and is enabled when not pending", () => {
    render(
      <PrimaryButton type="submit" pending={false} pendingLabel="Signing in…">
        Sign in
      </PrimaryButton>,
    );

    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
  });
});
