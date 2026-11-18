import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterSelect } from "./FilterSelect";

const options = [
  { value: "", label: "All" },
  { value: "DEP", label: "Deposit" },
  { value: "WDW", label: "Withdrawal" },
];

function renderSelect(onChange = vi.fn(), value = "") {
  render(<FilterSelect label="Type" value={value} options={options} onChange={onChange} />);
  return onChange;
}

describe("FilterSelect", () => {
  it("shows the label inline with the selected value", () => {
    renderSelect(vi.fn(), "DEP");

    const combobox = screen.getByRole("combobox", { name: "Type" });
    expect(combobox).toHaveTextContent("Type:");
    expect(combobox).toHaveTextContent("Deposit");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens the option list on click and marks the selected option", () => {
    renderSelect(vi.fn(), "DEP");

    fireEvent.click(screen.getByRole("combobox", { name: "Type" }));

    expect(screen.getByRole("combobox", { name: "Type" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["All", "Deposit", "Withdrawal"]);
    expect(screen.getByRole("option", { name: "Deposit" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "All" })).toHaveAttribute("aria-selected", "false");
  });

  it("calls onChange with the chosen value and closes the list", () => {
    const onChange = renderSelect();

    fireEvent.click(screen.getByRole("combobox", { name: "Type" }));
    fireEvent.click(screen.getByRole("option", { name: "Withdrawal" }));

    expect(onChange).toHaveBeenCalledWith("WDW");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("moves with arrows, chooses with Enter and closes with Escape without changing the value", () => {
    const onChange = renderSelect();
    const combobox = screen.getByRole("combobox", { name: "Type" });

    fireEvent.keyDown(combobox, { key: "ArrowDown" });
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(combobox, { key: "ArrowDown" });
    fireEvent.keyDown(combobox, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("DEP");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    onChange.mockClear();
    fireEvent.keyDown(combobox, { key: "ArrowDown" });
    fireEvent.keyDown(combobox, { key: "ArrowDown" });
    fireEvent.keyDown(combobox, { key: "Escape" });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes the list when clicking outside", () => {
    renderSelect();

    fireEvent.click(screen.getByRole("combobox", { name: "Type" }));
    fireEvent.mouseDown(document.body);

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
