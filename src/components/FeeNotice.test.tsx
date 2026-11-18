import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Activity, StrictMode } from "react";
import { FeeNotice } from "./FeeNotice";

function setNoticeCookie(value: string) {
  document.cookie = `fee_notice=${value}; path=/`;
}

async function navigateAway() {
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
}

function hasNoticeCookie() {
  return document.cookie.split("; ").some((cookie) => cookie.startsWith("fee_notice="));
}

describe("FeeNotice", () => {
  afterEach(() => {
    document.cookie = "fee_notice=; max-age=0; path=/";
  });

  it("shows Fee created. from the notice cookie and deletes it", async () => {
    setNoticeCookie("created");

    render(<FeeNotice />);

    expect(screen.getByRole("status")).toHaveTextContent("Fee created.");
    await vi.waitFor(() => expect(hasNoticeCookie()).toBe(false));
  });

  it("shows Fee updated.", () => {
    setNoticeCookie("updated");

    render(<FeeNotice />);

    expect(screen.getByRole("status")).toHaveTextContent("Fee updated.");
  });

  it("shows nothing without a known notice", () => {
    setNoticeCookie("other");

    render(<FeeNotice />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("does not show the notice again after leaving the list and coming back", async () => {
    setNoticeCookie("created");
    const { rerender } = render(<Activity mode="visible"><FeeNotice /></Activity>);
    expect(screen.getByRole("status")).toHaveTextContent("Fee created.");

    rerender(<Activity mode="hidden"><FeeNotice /></Activity>);
    await navigateAway();
    rerender(<Activity mode="visible"><FeeNotice /></Activity>);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows the new notice when coming back from another create or edit", async () => {
    setNoticeCookie("created");
    const { rerender } = render(<Activity mode="visible"><FeeNotice /></Activity>);

    rerender(<Activity mode="hidden"><FeeNotice /></Activity>);
    await navigateAway();
    setNoticeCookie("updated");
    rerender(<Activity mode="visible"><FeeNotice /></Activity>);

    expect(screen.getByRole("status")).toHaveTextContent("Fee updated.");
  });

  it("shows the notice when React mounts the component twice in development", () => {
    setNoticeCookie("updated");

    render(<StrictMode><Activity mode="visible"><FeeNotice /></Activity></StrictMode>);

    expect(screen.getByRole("status")).toHaveTextContent("Fee updated.");
  });
});
