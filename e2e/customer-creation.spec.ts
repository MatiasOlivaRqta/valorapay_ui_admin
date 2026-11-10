import { expect, test } from "@playwright/test";

test("admin creates a customer and sees it in the list with the link pending", async ({ page }) => {
  await page.goto("/customers");

  await page.getByRole("link", { name: "New customer" }).click();
  await expect(page).toHaveURL(/\/customers\/new$/);

  await page.getByRole("radio", { name: "Business" }).check();
  await page.getByLabel("Email").fill("acme@valorepay.test");
  await page.getByLabel("Nick").fill("Acme");
  await page.getByRole("button", { name: "Create customer" }).click();

  await expect(page).toHaveURL(/\/customers\?link=pending$/);
  await expect(page.getByText("The customer was created, but the verification link is pending.")).toBeVisible();
  await expect(page.getByRole("cell", { name: "Acme", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "acme@valorepay.test" })).toBeVisible();
});

test("the form shows the error when the email is already used", async ({ page }) => {
  await page.goto("/customers/new");

  await page.getByRole("radio", { name: "Business" }).check();
  await page.getByLabel("Email").fill("acme@valorepay.test");
  await page.getByLabel("Nick").fill("Acme Two");
  await page.getByRole("button", { name: "Create customer" }).click();

  await expect(page.getByText("The email has already been taken.")).toBeVisible();
  await expect(page.getByLabel("Nick")).toHaveValue("Acme Two");
});

test("admin resends the verification email from the customer row", async ({ page }) => {
  await page.goto("/customers?search=acme%40valorepay.test");
  const row = page.getByRole("row").filter({ hasText: "acme@valorepay.test" });

  await row.getByRole("button", { name: "Resend verification email" }).click();

  await expect(row.getByRole("status")).toHaveText("The link is still pending. Try again.");
});

test("admin deactivates a customer after confirming and sees it with the deleted filter", async ({ page }) => {
  await page.goto("/customers?search=acme%40valorepay.test");
  const row = page.getByRole("row").filter({ hasText: "acme@valorepay.test" });

  await row.getByRole("button", { name: "Deactivate" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Deactivate Acme? They will lose access.");
  await dialog.getByRole("button", { name: "Deactivate" }).click();

  await expect(page.getByRole("cell", { name: "acme@valorepay.test" })).toHaveCount(0);

  await page.goto("/customers?search=acme%40valorepay.test&deleted=only");
  const deletedRow = page.getByRole("row").filter({ hasText: "acme@valorepay.test" });
  await expect(deletedRow.getByRole("cell", { name: "Deleted" })).toBeVisible();
  await expect(deletedRow.getByRole("button", { name: "Deactivate" })).toHaveCount(0);
});

test("admin reactivates a deactivated customer after confirming and sees it active in the default list", async ({ page }) => {
  await page.goto("/customers?search=acme%40valorepay.test&deleted=only");
  const row = page.getByRole("row").filter({ hasText: "acme@valorepay.test" });

  await row.getByRole("button", { name: "Reactivate" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Reactivate Acme? They will recover access.");
  await dialog.getByRole("button", { name: "Reactivate" }).click();

  await expect(page.getByRole("cell", { name: "acme@valorepay.test" })).toHaveCount(0);

  await page.goto("/customers?search=acme%40valorepay.test");
  const activeRow = page.getByRole("row").filter({ hasText: "acme@valorepay.test" });
  await expect(activeRow.getByRole("cell", { name: "Active" })).toBeVisible();
});

test("admin edits a customer from the row and sees the change in the table", async ({ page }) => {
  await page.goto("/customers?search=acme%40valorepay.test");
  const row = page.getByRole("row").filter({ hasText: "acme@valorepay.test" });

  await row.getByRole("link", { name: "Edit" }).click();
  await page.waitForURL("**/customers/*/edit");
  await expect(page.getByLabel("Nick")).toHaveValue("Acme");
  await page.getByLabel("Nick").fill("Acme Corp");
  await page.getByRole("button", { name: "Save changes" }).click();

  await page.waitForURL((url) => url.pathname === "/customers");
  await page.goto("/customers?search=acme%40valorepay.test");
  await expect(row.getByRole("cell", { name: "Acme Corp", exact: true })).toBeVisible();
});
