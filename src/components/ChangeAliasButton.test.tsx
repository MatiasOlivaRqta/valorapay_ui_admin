import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChangeAliasButton, type ChangeAliasState } from "./ChangeAliasButton";

function renderButton() {
  const action = vi.fn<(prevState: ChangeAliasState, formData: FormData) => Promise<ChangeAliasState>>();
  render(<ChangeAliasButton customerId="customer-1" cvuId="cvu-1" currentAlias="acme.pagos" action={action} />);
  return action;
}

function submitAlias(alias: string) {
  fireEvent.click(screen.getByRole("button", { name: "Change alias" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Alias" }), { target: { value: alias } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
}

describe("ChangeAliasButton", () => {
  it("opens a dialog with the current alias prefilled", () => {
    renderButton();

    fireEvent.click(screen.getByRole("button", { name: "Change alias" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Alias" })).toHaveValue("acme.pagos");
  });

  it("submits the ids and the new alias and closes on success", async () => {
    const action = renderButton();
    action.mockResolvedValue({ result: "changed" });

    submitAlias("acme.nuevo");

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    const formData = action.mock.calls[0][1];
    expect(formData.get("customerId")).toBe("customer-1");
    expect(formData.get("cvuId")).toBe("cvu-1");
    expect(formData.get("alias")).toBe("acme.nuevo");
  });

  it.each([
    ["ALIAS_ALREADY_TAKEN", /already taken/i],
    ["BANK_UNAVAILABLE", /bank/i],
    ["VALIDATION_ERROR", /6 to 20/],
  ] as const)("shows the error message for %s and keeps the dialog open", async (result, message) => {
    const action = renderButton();
    action.mockResolvedValue({ result });

    submitAlias("acme.nuevo");

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("ChangeAliasButton reopening", () => {
  it("reopens without the previous error and with the current alias", async () => {
    const action = renderButton();
    action.mockResolvedValue({ result: "ALIAS_ALREADY_TAKEN" });
    submitAlias("acme.nuevo");
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Change alias" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Alias" })).toHaveValue("acme.pagos");
  });
});
