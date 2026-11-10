import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SelectInput } from "./SelectInput";

const OPTIONS = [
  { value: "C", label: "Person" },
  { value: "B", label: "Business" },
];

describe("SelectInput", () => {
  it("links the label, renders the options and shows the error with aria-invalid and aria-describedby", () => {
    render(<SelectInput id="type" label="Type" name="type" options={OPTIONS} error="Choose a type." />);

    const select = screen.getByLabelText("Type");
    expect(select).toHaveAttribute("name", "type");
    expect(screen.getByRole("option", { name: "Person" })).toHaveValue("C");
    expect(screen.getByRole("option", { name: "Business" })).toHaveValue("B");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription("Choose a type.");
  });

  it("is valid and has no description without an error", () => {
    render(<SelectInput id="type" label="Type" options={OPTIONS} />);

    const select = screen.getByLabelText("Type");
    expect(select).toHaveAttribute("aria-invalid", "false");
    expect(select).not.toHaveAttribute("aria-describedby");
  });
});
