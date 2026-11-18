import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("renders the title as the page heading", () => {
    render(<PageHeader title="Customers" />);

    expect(screen.getByRole("heading", { level: 1, name: "Customers" })).toBeInTheDocument();
  });

  it("renders the action when given", () => {
    render(<PageHeader title="Customers" action={<a href="/customers/new">New customer</a>} />);

    expect(screen.getByRole("link", { name: "New customer" })).toHaveAttribute("href", "/customers/new");
  });
});
