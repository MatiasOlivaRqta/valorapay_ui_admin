import { expect, test } from "@playwright/test";

test("shows the total of 45 customers", async ({ page }) => {
  await page.goto("/customers");

  await expect(page.getByText("45 customers")).toBeVisible();
});

test("moves forward and back between pages", async ({ page }) => {
  await page.goto("/customers");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();

  await page.getByRole("link", { name: "Next" }).click();
  await expect(page).toHaveURL(/\/customers\?page=2$/);
  await expect(page.getByText("Page 2 of 3")).toBeVisible();

  await page.getByRole("link", { name: "Previous" }).click();
  await expect(page).toHaveURL(/\/customers\?page=1$/);
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

test("an out-of-range page ends up on the last page", async ({ page }) => {
  await page.goto("/customers?page=99");

  await expect(page).toHaveURL(/\/customers\?page=3$/);
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
});

test("searching finds a customer from another page and shows the total", async ({ page }) => {
  await page.goto("/customers");

  await page.getByRole("searchbox", { name: "Search customers" }).fill("alex.garcia");

  await expect(page).toHaveURL(/\/customers\?search=alex\.garcia$/);
  await expect(page.getByText("1 customers")).toBeVisible();
  await expect(page.getByRole("cell", { name: "Alex Garcia" })).toBeVisible();
});

test("paginating keeps the search", async ({ page }) => {
  await page.goto("/customers?search=valorepay.test");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();

  await page.getByRole("link", { name: "Next" }).click();

  await expect(page).toHaveURL(/\/customers\?search=valorepay\.test&page=2$/);
  await expect(page.getByText("Page 2 of 3")).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search customers" })).toHaveValue("valorepay.test");
});

test("a search with no matches shows a message and clearing it brings back the full list", async ({ page }) => {
  await page.goto("/customers");
  const search = page.getByRole("searchbox", { name: "Search customers" });

  await search.fill("no-such-customer");
  await expect(page.getByText('No customers match "no-such-customer".')).toBeVisible();

  await search.fill("");
  await expect(page).toHaveURL(/\/customers$/);
  await expect(page.getByText("45 customers")).toBeVisible();
});

test("the search field keeps focus while typing", async ({ page }) => {
  await page.goto("/customers");
  const search = page.getByRole("searchbox", { name: "Search customers" });

  await search.click();
  await search.pressSequentially("alex", { delay: 400 });

  await expect(search).toBeFocused();
  await expect(search).toHaveValue("alex");
  await expect(page).toHaveURL(/\/customers\?search=alex$/);
});

test("an out-of-range page with a search ends up on the last page and keeps the search", async ({ page }) => {
  await page.goto("/customers?search=valorepay.test&page=99");

  await expect(page).toHaveURL(/\/customers\?search=valorepay\.test&page=3$/);
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
});

test("the Customers link clears the search field", async ({ page }) => {
  await page.goto("/customers?search=alex");
  const search = page.getByRole("searchbox", { name: "Search customers" });
  await expect(search).toHaveValue("alex");

  await page.getByRole("link", { name: "Customers" }).click();

  await expect(page).toHaveURL(/\/customers$/);
  await expect(page.getByText("45 customers")).toBeVisible();
  await expect(search).toHaveValue("");
});

test("choosing Deleted changes the URL and shows the empty state", async ({ page }) => {
  await page.goto("/customers");

  await page.getByRole("combobox", { name: "Deleted" }).click();
  await page.getByRole("option", { name: "Deleted" }).click();

  await expect(page).toHaveURL(/\/customers\?deleted=only$/);
  await expect(page.getByText("No customers match these filters")).toBeVisible();
});

test("the transfers filter and a search are kept while paginating", async ({ page }) => {
  await page.goto("/customers?search=valorepay.test");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();

  await page.getByRole("combobox", { name: "Transfers" }).click();
  await page.getByRole("option", { name: "No" }).click();
  await expect(page).toHaveURL(/\/customers\?search=valorepay\.test&transfer=false$/);

  await page.getByRole("link", { name: "Next" }).click();

  await expect(page).toHaveURL(/\/customers\?search=valorepay\.test&transfer=false&page=2$/);
  await expect(page.getByText("Page 2 of 3")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Transfers" })).toContainText("No");
  await expect(page.getByRole("searchbox", { name: "Search customers" })).toHaveValue("valorepay.test");
});

test("changing a filter goes back to the first page", async ({ page }) => {
  await page.goto("/customers?page=2");
  await expect(page.getByText("Page 2 of 3")).toBeVisible();

  await page.getByRole("combobox", { name: "Transfers" }).click();
  await page.getByRole("option", { name: "No" }).click();

  await expect(page).toHaveURL(/\/customers\?transfer=false$/);
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

test("an out-of-range page with filters ends up on the last page and keeps the filters", async ({ page }) => {
  await page.goto("/customers?transfer=false&deleted=with&page=99");

  await expect(page).toHaveURL(/\/customers\?deleted=with&transfer=false&page=3$/);
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
});

test("the status filter and a search are kept while paginating", async ({ page }) => {
  await page.goto("/customers");

  await page.getByRole("searchbox", { name: "Search customers" }).fill("valorepay.test");
  await expect(page).toHaveURL(/\/customers\?search=valorepay\.test$/);
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Active" }).click();
  await expect(page).toHaveURL(/\/customers\?search=valorepay\.test&active=true$/);

  await page.getByRole("link", { name: "Next" }).click();

  await expect(page).toHaveURL(/\/customers\?search=valorepay\.test&active=true&page=2$/);
  await expect(page.getByRole("combobox", { name: "Status" })).toContainText("Active");
});
