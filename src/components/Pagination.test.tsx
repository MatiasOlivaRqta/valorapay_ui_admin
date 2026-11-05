import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("is not shown with a single page", () => {
    render(<Pagination current_page={1} last_page={1} />);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("disables Previous on the first page", () => {
    render(<Pagination current_page={1} last_page={3} />);

    expect(screen.getByText("Previous")).toHaveAttribute("aria-disabled", "true");
    expect(screen.queryByRole("link", { name: "Previous" })).not.toBeInTheDocument();
  });

  it("disables Next on the last page", () => {
    render(<Pagination current_page={3} last_page={3} />);

    expect(screen.getByText("Next")).toHaveAttribute("aria-disabled", "true");
    expect(screen.queryByRole("link", { name: "Next" })).not.toBeInTheDocument();
  });
});
