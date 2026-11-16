import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionDialog } from "./ActionDialog";

type State = { result?: "done" | "failed" };

function renderDialog(action: (prevState: State, formData: FormData) => Promise<State>) {
  render(
    <ActionDialog<State>
      triggerLabel="Open action"
      title="Confirm action"
      description="Are you sure?"
      submitLabel="Confirm"
      pendingLabel="Confirming…"
      action={action}
      successResult="done"
      messages={{ failed: "It failed." }}
    >
      {() => <input aria-label="Note" name="note" />}
    </ActionDialog>,
  );
}

function openDialog() {
  fireEvent.click(screen.getByRole("button", { name: "Open action" }));
  return screen.getByRole("dialog");
}

describe("ActionDialog", () => {
  it("reopens without the previous error and with empty fields", async () => {
    renderDialog(vi.fn().mockResolvedValue({ result: "failed" }));
    const dialog = openDialog();
    fireEvent.change(within(dialog).getByLabelText("Note"), { target: { value: "first try" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("It failed.");

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    const reopened = openDialog();

    expect(within(reopened).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(reopened).getByLabelText("Note")).toHaveValue("");
  });

  it("keeps the error while retrying without closing", async () => {
    let resolveRetry: (state: State) => void = () => {};
    const action = vi.fn()
      .mockResolvedValueOnce({ result: "failed" })
      .mockImplementationOnce(() => new Promise<State>((resolve) => {
        resolveRetry = resolve;
      }));
    renderDialog(action);
    const dialog = openDialog();
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("It failed.");

    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm" }));
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(2));

    expect(screen.getByRole("alert")).toHaveTextContent("It failed.");
    resolveRetry({ result: "done" });
  });

  it("closes on success", async () => {
    renderDialog(vi.fn().mockResolvedValue({ result: "done" }));

    fireEvent.click(within(openDialog()).getByRole("button", { name: "Confirm" }));

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("links the dialog to its description", () => {
    renderDialog(vi.fn());

    expect(openDialog()).toHaveAccessibleDescription("Are you sure?");
  });

  it("shows and links the description in the confirmation appearance", () => {
    render(
      <ActionDialog<State>
        appearance="confirmation"
        triggerLabel="Open action"
        title="Confirm action"
        description="This cannot be undone."
        submitLabel="Confirm"
        pendingLabel="Confirming…"
        action={vi.fn()}
        successResult="done"
        messages={{ failed: "It failed." }}
      >
        {() => null}
      </ActionDialog>,
    );

    expect(openDialog()).toHaveAccessibleDescription("This cannot be undone.");
  });
});
