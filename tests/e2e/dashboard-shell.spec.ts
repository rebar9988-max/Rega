import { expect, test } from "./fixtures";
import { ADMIN } from "./global-setup";

test("admin dashboard shell keeps mobile navigation and global search usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/de/login?next=${encodeURIComponent("/dr")}`);
  await page.getByLabel("E-Mail", { exact: true }).fill(ADMIN.email);
  await page.getByLabel("Passwort", { exact: true }).fill(ADMIN.password);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page).toHaveURL(/\/dr$/);

  const shell = page.locator(".dr-shell");
  const bottomNav = shell.locator(":scope > nav");
  await expect(bottomNav).toBeVisible();
  await expect(bottomNav.getByRole("link").first()).toBeVisible();

  // The dialog opens at the inline-start edge in RTL, matching the desktop sidebar position.
  await page.locator("html").evaluate((element) => element.setAttribute("dir", "rtl"));
  const menuButton = shell.locator("header").getByRole("button").first();
  await menuButton.click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);
  const drawerBounds = await drawer.evaluate((element) => ({ left: element.getBoundingClientRect().left, right: element.getBoundingClientRect().right }));
  expect(drawerBounds.left).toBeGreaterThan(0);
  expect(drawerBounds.right).toBeGreaterThanOrEqual(viewportWidth - 1);
  await expect(drawer.getByRole("button").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(menuButton).toBeFocused();

  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog");
  await expect(palette).toBeVisible();
  await expect(palette.locator("input")).toBeFocused();
  await palette.locator("input").fill("Unternehmen");
  const businessSearch = palette.getByRole("link", { name: /Unternehmen/ }).first();
  await expect(businessSearch).toBeVisible();
  await expect(businessSearch).toHaveAttribute("href", "/dr/businesses?q=Unternehmen");
});
