import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CustomerPicker } from "./CustomerPicker";

const replace = vi.hoisted(() => vi.fn());
const currentParams = vi.hoisted(() => ({ value: "" }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(currentParams.value),
}));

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

describe("CustomerPicker", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    replace.mockClear();
    currentParams.value = "";
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("searches 300 ms after the last keystroke", async () => {
    const searchAction = vi.fn().mockResolvedValue([]);
    render(<CustomerPicker searchAction={searchAction} />);

    type("an");
    await wait(299);
    type("ana");
    await wait(299);
    expect(searchAction).not.toHaveBeenCalled();

    await wait(1);
    expect(searchAction).toHaveBeenCalledTimes(1);
    expect(searchAction).toHaveBeenCalledWith("ana");
  });

  it("shows the matches and filters by the picked customer", async () => {
    const searchAction = vi.fn().mockResolvedValue([{ id: "customer-1", email: "ana@valorepay.test" }]);
    currentParams.value = "type=DEP&page=2";
    render(<CustomerPicker searchAction={searchAction} />);

    type("ana");
    await wait(300);
    fireEvent.click(screen.getByRole("option", { name: "ana@valorepay.test" }));

    expect(replace).toHaveBeenCalledWith("/fees?type=DEP&customer_id=customer-1&customer_email=ana%40valorepay.test");
  });

  it("ignores a response that arrives after a newer search", async () => {
    const first = deferred();
    const second = deferred();
    const searchAction = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    render(<CustomerPicker searchAction={searchAction} />);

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

  it("removes the customer filter when the text is erased", () => {
    const searchAction = vi.fn();
    currentParams.value = "customer_id=customer-1&customer_email=ana%40valorepay.test&method=qr&page=2";
    render(<CustomerPicker searchAction={searchAction} />);

    type("");

    expect(replace).toHaveBeenCalledWith("/fees?method=qr");
    expect(searchAction).not.toHaveBeenCalled();
  });

  it("shows the selected customer from the URL and clears it", () => {
    currentParams.value = "customer_id=customer-1&customer_email=ana%40valorepay.test&method=qr&page=2";
    render(<CustomerPicker searchAction={vi.fn()} />);

    expect(screen.getByRole("combobox", { name: "Customer" })).toHaveValue("ana@valorepay.test");

    fireEvent.click(screen.getByRole("button", { name: "Clear customer" }));

    expect(replace).toHaveBeenCalledWith("/fees?method=qr");
  });
});
