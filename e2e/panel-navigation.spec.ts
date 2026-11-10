import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("on a phone the menu opens from the menu button and the page has no horizontal scroll", async ({ page }) => {
  await page.goto("/customers");

  const feesLink = page.getByRole("link", { name: "Fees" });
  await expect(feesLink).toBeHidden();

  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(feesLink).toBeVisible();

  await feesLink.click();
  await expect(page).toHaveURL(/\/fees$/);
  await expect(page.getByRole("link", { name: "Fees" })).toBeHidden();

  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalScroll).toBe(false);
});
