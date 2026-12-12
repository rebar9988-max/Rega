import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

/** Community (owner 2026-12-12): public list of reviewed posts; signed-out visitors are sent to sign in to post. */
test("community: page, sign-in prompt and home band", async ({ page }) => {
  await page.goto("/ckb/community");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("کۆمەڵگا");
  const login = page.getByTestId("community-login");
  await expect(login).toBeVisible();
  await expect(login).toHaveAttribute("href", /\/ckb\/login\?next=/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const a11y = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(a11y.violations).toEqual([]);

  await page.goto("/en");
  const band = page.getByTestId("home-community");
  await expect(band).toBeVisible();
  await expect(page.getByTestId("home-community-compose")).toHaveAttribute("href", "/en/community#compose");
});
