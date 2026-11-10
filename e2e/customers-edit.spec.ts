import { expect, test, type Page } from "@playwright/test";

const MIN_TARGET_HEIGHT = 44;
const UNKNOWN_CUSTOMER_ID = "01900000-0000-7000-8000-000000000000";

async function expectNoHorizontalScroll(page: Page) {
  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalScroll).toBe(false);
}

test("opening the edit page of an unknown customer shows Customer not found", async ({ page }) => {
  await page.goto(`/customers/${UNKNOWN_CUSTOMER_ID}/edit`);

  await expect(page.getByText("Customer not found")).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to customers" })).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the customer edit page loads by URL with no horizontal scroll and 44 px tall controls", async ({ page }) => {
    await page.goto("/customers");
    const editLink = page.getByRole("link", { name: "Edit" }).first();
    const href = await editLink.getAttribute("href");

    await page.goto(href ?? "/customers");
    await expect(page.getByRole("button", { name: "Save changes" })).toBeVisible();
    await expect(page.getByLabel("Email")).not.toHaveValue("");
    await expectNoHorizontalScroll(page);
    for (const control of [
      page.getByLabel("Email"),
      page.getByRole("button", { name: "Save changes" }),
      page.getByRole("link", { name: "Back to customers" }),
    ]) {
      const box = await control.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(MIN_TARGET_HEIGHT);
    }
  });
});
