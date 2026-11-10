import { expect, test, type Page } from "@playwright/test";

const ADMIN_EMAIL = "e2e-admin@valorepay.test";
const MIN_TARGET_HEIGHT = 44;

test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });

async function expectNoHorizontalScroll(page: Page) {
  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalScroll).toBe(false);
}

async function expectTallEnough(page: Page, names: { label?: string; button?: string }[]) {
  for (const { label, button } of names) {
    const control = label ? page.getByLabel(label) : page.getByRole("button", { name: button });
    const box = await control.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(MIN_TARGET_HEIGHT);
  }
}

test("on a phone the login and verify screens have no horizontal scroll and 44 px tall controls", async ({ page }) => {
  await page.goto("/login");
  await expectNoHorizontalScroll(page);
  await expectTallEnough(page, [{ label: "Email" }, { label: "Password" }, { button: "Sign in" }]);

  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD ?? "");
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.waitForURL("**/login/verify");
  await expectNoHorizontalScroll(page);
  await expectTallEnough(page, [{ label: "Authentication code" }, { button: "Verify" }]);
});
