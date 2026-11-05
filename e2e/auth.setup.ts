import { expect, test as setup } from "@playwright/test";
import { generateTotpCode } from "./totp";

const ADMIN_EMAIL = "e2e-admin@valorepay.test";

setup("a valid TOTP code leads to the panel", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN_EMAIL);
  await page.getByLabel("Password").fill(process.env.E2E_ADMIN_PASSWORD ?? "");
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.waitForURL("**/login/verify");
  await page.getByLabel("Authentication code").fill(generateTotpCode(process.env.E2E_ADMIN_TOTP_SECRET ?? ""));
  await page.getByLabel("Authentication code").press("Enter");

  await expect(page.getByRole("heading", { name: "Welcome, E2E Admin" })).toBeVisible();
  await page.context().storageState({ path: "e2e/.auth/admin.json" });
});
