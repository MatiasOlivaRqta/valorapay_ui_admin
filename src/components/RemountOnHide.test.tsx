import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Activity } from "react";
import { RemountOnHide } from "./RemountOnHide";

function Page({ mode }: { mode: "visible" | "hidden" }) {
  return (
    <Activity mode={mode}>
      <RemountOnHide>
        <label>
          Name
          <input />
        </label>
      </RemountOnHide>
    </Activity>
  );
}

describe("RemountOnHide", () => {
  it("resets its children's state after being hidden and shown again", () => {
    const { rerender } = render(<Page mode="visible" />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "typed" } });

    rerender(<Page mode="hidden" />);
    rerender(<Page mode="visible" />);

    expect(screen.getByLabelText("Name")).toHaveValue("");
  });
});
