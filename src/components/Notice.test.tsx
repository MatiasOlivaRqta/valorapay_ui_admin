import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Notice } from "./Notice";

describe("Notice", () => {
  it("announces an error variant as an alert", () => {
    render(<Notice variant="error">The CVUs could not be loaded</Notice>);

    expect(screen.getByRole("alert")).toHaveTextContent("The CVUs could not be loaded");
  });

  it("announces a status variant as a status", () => {
    render(<Notice variant="status">A confirmation link was sent to the new email.</Notice>);

    expect(screen.getByRole("status")).toHaveTextContent("A confirmation link was sent to the new email.");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
