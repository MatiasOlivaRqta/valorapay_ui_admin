import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeeAmountInput } from "./FeeAmountInput";

function type(value: string) {
  fireEvent.change(screen.getByLabelText("Amount"), { target: { value } });
}

describe("FeeAmountInput", () => {
  it("keeps only valid percentages up to 100 with 2 decimals", () => {
    render(<FeeAmountInput kind="percentage" label="Amount" id="amount" name="amount" defaultValue="0" />);
    const input = screen.getByLabelText("Amount");

    type("50.50");
    expect(input).toHaveValue("50.50");
    type("50.505");
    expect(input).toHaveValue("50.50");
    type("101");
    expect(input).toHaveValue("50.50");
    type("50,5");
    expect(input).toHaveValue("50.50");
    type("5a");
    expect(input).toHaveValue("50.50");
    type("100");
    expect(input).toHaveValue("100");
    type("100.01");
    expect(input).toHaveValue("100");
    type("");
    expect(input).toHaveValue("");
  });

  it("keeps only valid fixed amounts up to 999999.99", () => {
    render(<FeeAmountInput kind="fixed" label="Amount" id="amount" name="amount" defaultValue="0" />);
    const input = screen.getByLabelText("Amount");

    type("999999.99");
    expect(input).toHaveValue("999999.99");
    type("1000000");
    expect(input).toHaveValue("999999.99");
    type("6.2");
    expect(input).toHaveValue("6.2");
    type("6.234");
    expect(input).toHaveValue("6.2");
    type("6,2");
    expect(input).toHaveValue("6.2");
    type("abc");
    expect(input).toHaveValue("6.2");
  });
});
