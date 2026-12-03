import { expect, test } from "@playwright/test";

// The chooser is hidden from automated browsers; present this page as a normal visitor with a German device.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    Object.defineProperty(navigator, "languages", { get: () => ["de-DE", "de"] });
  });
});

test("first visit shows the language chooser once and remembers the choice", async ({ page }) => {
  await page.goto("/ckb");
  const dialog = page.getByRole("dialog", { name: "بەخێرهاتی" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("radio")).toHaveCount(11);
  await expect(dialog.getByRole("radio", { name: /کوردیی سۆرانی/ })).toBeChecked();
  await expect(dialog.getByText("زمانی ئامێر")).toBeVisible();
  await dialog.getByRole("radio", { name: /Deutsch/ }).check({ force: true });
  await dialog.getByRole("button", { name: "Weiter" }).click();
  await expect(page).toHaveURL(/\/de$/);
  await expect(page.getByTestId("language-onboarding")).toHaveCount(0);
  await page.goto("/ckb");
  await expect(page.getByTestId("language-onboarding")).toHaveCount(0);
});
