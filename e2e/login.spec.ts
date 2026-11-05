import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = "e2e-admin@valorepay.test";
const INVALID_CODE = "000000";

test.use({ storageState: { cookies: [], origins: [] } });

test("an invalid code shows an error and gives no access", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD ?? "");
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.waitForURL("**/login/verify");
  await page.getByLabel("Authentication code").fill(INVALID_CODE);
  await page.getByLabel("Authentication code").press("Enter");

  await expect(page.getByText("The code is not valid. Try again with a new code.")).toBeVisible();

  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});
