import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CustomersTable } from "./CustomersTable";

describe("CustomersTable", () => {
  it("shows the customer total", () => {
    render(
      <CustomersTable
        customers={[
          {
            id: "customer-1",
            first_name: "Ada",
            last_name: "Lovelace",
            email: "ada@example.com",
            active: true,
          },
        ]}
        total={42}
      />,
    );

    expect(screen.getByText("42 customers")).toBeInTheDocument();
  });

  it("shows the empty state when there are no customers", () => {
    render(<CustomersTable customers={[]} total={0} />);

    expect(screen.getByText("No customers yet.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
