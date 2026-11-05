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
