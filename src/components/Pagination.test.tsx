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

describe("Pagination with a search", () => {
  it("keeps the search in its links", () => {
    render(<Pagination current_page={2} last_page={3} search="ana maría" />);

    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute(
      "href",
      "/customers?search=ana+mar%C3%ADa&page=1",
    );
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/customers?search=ana+mar%C3%ADa&page=3",
    );
  });
});

describe("Pagination without a search", () => {
  it("links only by page", () => {
    render(<Pagination current_page={2} last_page={3} />);

    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute("href", "/customers?page=1");
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "/customers?page=3");
  });
});

describe("Pagination with filters", () => {
  it("keeps the filters in its links, after the search and before the page", () => {
    render(<Pagination current_page={1} last_page={3} search="ana" status="deactivated" transfer="false" />);

    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/customers?search=ana&status=deactivated&transfer=false&page=2",
    );
  });

  it("keeps the status filter in its links", () => {
    render(<Pagination current_page={2} last_page={3} search="ana" active="false" />);

    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/customers?search=ana&active=false&page=3",
    );
  });
});

describe("Pagination on the CVUs tab", () => {
  it("keeps search and active in the CVU page links", () => {
    render(<Pagination current_page={2} last_page={3} pathname="/customers/customer-1/cvus" search="mesa" active="false" />);

    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "/customers/customer-1/cvus?search=mesa&active=false&page=3");
  });
});

describe("Pagination with customer fee filters", () => {
  it("keeps cvu_id in the page links", () => {
    render(<Pagination current_page={2} last_page={3} pathname="/customers/customer-1/fees" type="DEP" cvu_id="cvu-1" />);

    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "/customers/customer-1/fees?type=DEP&cvu_id=cvu-1&page=3");
  });
});
