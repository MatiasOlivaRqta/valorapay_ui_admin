import { expect, test, type Locator, type Page } from "@playwright/test";

const MIN_TARGET_HEIGHT = 44;

test.use({ viewport: { width: 390, height: 844 } });

async function expectNoHorizontalScroll(page: Page) {
  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalScroll).toBe(false);
}

async function expectTallEnough(controls: Locator[]) {
  for (const control of controls) {
    const box = await control.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(MIN_TARGET_HEIGHT);
  }
}

test("on a phone the customers list and new customer form have no horizontal scroll and 44 px tall controls", async ({ page }) => {
  await page.goto("/customers");
  await expect(page.getByRole("table")).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectTallEnough([
    page.getByRole("searchbox", { name: "Search customers" }),
    page.getByRole("link", { name: "Next" }),
  ]);

  await page.goto("/customers/new");
  await expectNoHorizontalScroll(page);
  await expectTallEnough([
    page.getByLabel("Type"),
    page.getByLabel("Email"),
    page.getByRole("button", { name: "Create customer" }),
  ]);
});
