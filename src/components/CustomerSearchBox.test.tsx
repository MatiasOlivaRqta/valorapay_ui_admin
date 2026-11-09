import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerSearchBox } from "./CustomerSearchBox";

type Match = { id: string; email: string };

function deferred() {
  let resolve: (matches: Match[]) => void = () => {};
  const promise = new Promise<Match[]>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function type(text: string) {
  fireEvent.change(screen.getByRole("combobox", { name: "Customer" }), { target: { value: text } });
}

async function wait(milliseconds: number) {
  await act(async () => {
    vi.advanceTimersByTime(milliseconds);
  });
}

describe("CustomerSearchBox", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("searches 300 ms after the last keystroke", async () => {
    const searchAction = vi.fn().mockResolvedValue([]);
    render(<CustomerSearchBox searchAction={searchAction} value={null} onSelect={vi.fn()} />);

    type("an");
    await wait(299);
    type("ana");
    await wait(299);
    expect(searchAction).not.toHaveBeenCalled();

    await wait(1);
    expect(searchAction).toHaveBeenCalledTimes(1);
    expect(searchAction).toHaveBeenCalledWith("ana");
  });

  it("ignores a response that arrives after a newer search", async () => {
    const first = deferred();
    const second = deferred();
    const searchAction = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    render(<CustomerSearchBox searchAction={searchAction} value={null} onSelect={vi.fn()} />);

    type("an");
    await wait(300);
    type("bru");
    await wait(300);
    await act(async () => {
      second.resolve([{ id: "customer-2", email: "bruno@valorepay.test" }]);
    });
    await act(async () => {
      first.resolve([{ id: "customer-1", email: "ana@valorepay.test" }]);
    });

    expect(screen.getByRole("option", { name: "bruno@valorepay.test" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "ana@valorepay.test" })).not.toBeInTheDocument();
  });

  it("reports the picked customer", async () => {
    const onSelect = vi.fn();
    const searchAction = vi.fn().mockResolvedValue([{ id: "customer-1", email: "ana@valorepay.test" }]);
    render(<CustomerSearchBox searchAction={searchAction} value={null} onSelect={onSelect} />);

    type("ana");
    await wait(300);
    fireEvent.click(screen.getByRole("option", { name: "ana@valorepay.test" }));

    expect(onSelect).toHaveBeenCalledWith({ id: "customer-1", email: "ana@valorepay.test" });
  });

  it("shows the selected customer and reports null when cleared or erased", () => {
    const onSelect = vi.fn();
    render(<CustomerSearchBox searchAction={vi.fn()} value={{ id: "customer-1", email: "ana@valorepay.test" }} onSelect={onSelect} />);

    expect(screen.getByRole("combobox", { name: "Customer" })).toHaveValue("ana@valorepay.test");

    fireEvent.click(screen.getByRole("button", { name: "Clear customer" }));
    expect(onSelect).toHaveBeenLastCalledWith(null);

    onSelect.mockClear();
    type("");
    expect(onSelect).toHaveBeenCalledWith(null);
  });
});
