import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "./LoginForm";

describe("LoginForm", () => {
  it("shows the notice as an alert", () => {
    render(<LoginForm action={vi.fn(async () => ({ email: "" }))} notice="Your session expired. Sign in again." />);

    expect(screen.getByRole("alert")).toHaveTextContent("Your session expired. Sign in again.");
  });
});
