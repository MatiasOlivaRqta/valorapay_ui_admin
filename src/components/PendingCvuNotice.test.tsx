import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PendingCvuNotice } from "./PendingCvuNotice";

describe("PendingCvuNotice", () => {
  it("shows the pending notice with attempts and last try", () => {
    render(<PendingCvuNotice pendingCvu={{ status: "pending", attempts: 3, last_attempt_at: "2026-11-16T10:00:00+00:00" }} />);

    expect(screen.getByText(/CVU creation pending · attempt 3 · last try 16\/11\/26.*7:00/)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the failed notice as an alert", () => {
    render(<PendingCvuNotice pendingCvu={{ status: "failed", attempts: 6, last_attempt_at: "2026-11-16T10:00:00+00:00" }} />);

    expect(screen.getByRole("alert")).toHaveTextContent(/CVU creation failed after 6 attempts · last try 16\/11\/26.*7:00/);
  });

  it("renders nothing without a pending CVU", () => {
    const { container } = render(<PendingCvuNotice pendingCvu={null} />);

    expect(container).toBeEmptyDOMElement();
  });
});
