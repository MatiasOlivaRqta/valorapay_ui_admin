import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusPill } from "./StatusPill";

describe("StatusPill", () => {
  it.each(["success", "neutral", "destructive"] as const)("shows the text and a dot hidden from screen readers with the %s tone", (tone) => {
    const { container } = render(<StatusPill tone={tone}>Active</StatusPill>);

    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
  });
});
