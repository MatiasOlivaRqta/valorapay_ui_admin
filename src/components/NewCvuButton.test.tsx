import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NewCvuButton, type NewCvuState } from "./NewCvuButton";

function renderButton(active = true) {
  const action = vi.fn<(prevState: NewCvuState, formData: FormData) => Promise<NewCvuState>>();
  render(<NewCvuButton customerId="customer-1" customerName="Avery Romero" active={active} action={action} />);
  return action;
}

function submitAlias(alias: string) {
  fireEvent.click(screen.getByRole("button", { name: "New CVU" }));
  fireEvent.change(screen.getByLabelText("Alias"), { target: { value: alias } });
  fireEvent.click(screen.getByRole("button", { name: "Create CVU" }));
}

describe("NewCvuButton", () => {
  it("hides the button for inactive customers", () => {
    renderButton(false);

    expect(screen.queryByRole("button", { name: "New CVU" })).not.toBeInTheDocument();
  });

  it("submits the optional alias and closes on success", async () => {
    const action = renderButton();
    action.mockResolvedValue({ result: "created" });

    submitAlias("acme.pagos");

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    const formData = action.mock.calls[0][1];
    expect(formData.get("customerId")).toBe("customer-1");
    expect(formData.get("alias")).toBe("acme.pagos");
  });

  it.each([
    ["ALIAS_ALREADY_TAKEN", "This alias is already taken."],
    ["VALIDATION_ERROR", "Use 6 to 20 lowercase letters, numbers, dots or hyphens."],
    ["CUSTOMER_WITHOUT_TAX_ID", "This customer has no CUIT yet, so a CVU can't be opened."],
  ] as const)("shows the error message for %s and keeps the dialog open", async (result, message) => {
    const action = renderButton();
    action.mockResolvedValue({ result });

    submitAlias("acme.pagos");

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("NewCvuButton dialog", () => {
  it("tells who the CVU is for and explains the alias format", () => {
    renderButton();

    fireEvent.click(screen.getByRole("button", { name: "New CVU" }));

    expect(screen.getByRole("dialog", { name: "New CVU" })).toHaveAccessibleDescription("Opens a new account in Bank A for Avery Romero.");
    expect(screen.getByLabelText("Alias")).toHaveAccessibleDescription(/6–20 lowercase letters, numbers, dots or hyphens/);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });
});

describe("NewCvuButton reopening", () => {
  it("reopens without the previous error and with an empty alias", async () => {
    const action = renderButton();
    action.mockResolvedValue({ result: "ALIAS_ALREADY_TAKEN" });
    submitAlias("acme.pagos");
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "New CVU" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Alias")).toHaveValue("");
  });
});
