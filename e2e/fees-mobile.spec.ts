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

test("on a phone the fee list, new fee and edit fee pages have no horizontal scroll and 44 px tall controls", async ({ page }) => {
  await page.goto("/fees/new");
  await expectNoHorizontalScroll(page);
  await expectTallEnough([
    page.getByRole("radio", { name: "Deposit" }),
    page.getByLabel("Percentage (%)"),
    page.getByRole("button", { name: "Create fee" }),
    page.getByRole("link", { name: "Back to fees" }),
  ]);
  await page.getByLabel("Percentage (%)").fill("1.5");
  await page.getByLabel("Fixed amount ($)").fill("10");
  await page.getByRole("button", { name: "Create fee" }).click();
  await expect(page.getByRole("status").or(page.getByRole("alert")).first()).toBeVisible();

  await page.goto("/fees");
  await expect(page.getByRole("table")).toBeVisible();
  await expectNoHorizontalScroll(page);
  const editLink = page.getByRole("link", { name: "Edit" }).first();
  await expectTallEnough([editLink]);

  await editLink.click();
  await page.waitForURL("**/fees/*/edit");
  await expect(page.getByLabel("Percentage (%)").first()).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectTallEnough([
    page.getByLabel("Percentage (%)").first(),
    page.getByRole("link", { name: "Back to fees" }),
  ]);

  await page.getByRole("button", { name: "Save changes" }).click();
  const sheet = page.getByRole("dialog", { name: "Confirm changes" });
  await expect(sheet.getByLabel("Authenticator code")).toBeVisible();
  await expectNoHorizontalScroll(page);
});
