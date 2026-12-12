import { siFacebook, siInstagram } from "simple-icons";
import { expect, test, openLanguageMenu } from "./fixtures";

const LOCALES = [["ckb", "rtl"], ["kmr", "ltr"], ["de", "ltr"], ["ar", "rtl"], ["tr", "ltr"]] as const;

for (const [locale, dir] of LOCALES) {
  test(`home renders with correct lang/dir for ${locale}`, async ({ page }) => {
    const res = await page.goto(`/${locale}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    await expect(page.locator("html")).toHaveAttribute("lang", /.+/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // No horizontal scrolling at any viewport.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("root redirects to the default locale", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/(ckb|de|en|ar|fa|tr|kmr)$/);
});

test("skip link is the first focus stop and targets main", async ({ page }) => {
  await page.goto("/de");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Zum Inhalt springen" });
  await expect(skip).toBeFocused();
  await expect(page.locator("main#main")).toHaveCount(1);
});

test("language switcher keeps the current page", async ({ page }) => {
  await page.goto("/de/projects");
  // On inner pages the switcher lives in the menu sheet.
  const langMenu = await openLanguageMenu(page);
  await langMenu.getByRole("link", { name: "Türkçe" }).click();
  await expect(page).toHaveURL(/\/tr\/projects$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("main navigation reaches every section", async ({ page, isMobile }) => {
  await page.goto("/de");
  const routes: [string, RegExp][] = isMobile
    ? [["Projekte & Dienstleistungen", /\/de\/projects$/], ["Dienstleistungen", /\/de\/services$/], ["Standorte", /\/de\/locations$/], ["REGA-Assistent", /\/de\/ai$/]]
    : [["Projekte & Dienstleistungen", /\/de\/projects$/], ["Dienstleistungen", /\/de\/services$/], ["In der Nähe", /\/de\/nearby$/], ["REGA-Assistent", /\/de\/ai$/]];
  for (const [name, url] of routes) {
    await page.getByRole("button", { name: "Menü" }).click();
    await page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/de");
  }
});

test("theme preference initializes and persists without a public toggle", async ({ page }) => {
  // The approved public header no longer exposes a theme toggle. Keep coverage on the
  // ThemeScript contract instead: a saved preference must be restored before paint.
  await page.goto("/de");
  await page.evaluate(() => localStorage.setItem("rega-theme", "dark"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.evaluate(() => localStorage.setItem("rega-theme", "light"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("unknown pages return a real 404 inside the shell", async ({ page }) => {
  const res = await page.goto("/de/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Seite nicht gefunden" })).toBeVisible();
  // The 404 offers search and the main sections.
  await expect(page.getByRole("main").getByRole("search").getByRole("searchbox")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Projekte & Dienstleistungen", exact: true })).toBeVisible();
  const biz = await page.goto("/de/businesses/does-not-exist");
  expect(biz?.status()).toBe(404);
});

test("robots.txt and sitemap.xml are served", async ({ request }) => {
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const sm = await request.get("/sitemap.xml");
  expect(sm.status()).toBe(200);
  const listings = await request.get("/sitemaps/businesses-1.xml");
  expect(listings.status()).toBe(200);
  expect(await listings.text()).toContain("/business/zagros-restaurant");
});

const MAIN_ROUTES = ["/ckb", "/ckb/projects", "/ckb/services", "/ckb/locations", "/ckb/nearby", "/ckb/ai", "/ckb/about", "/ckb/login", "/ckb/contact"];

test("footer is on the home page only: compact navigation there, none elsewhere; legal links in the menu on every page", async ({ page }) => {
  // Home: one compact footer, last on the page, with About, contact and the legal column.
  await page.goto("/ckb");
  const footer = page.locator("footer");
  await expect(footer).toHaveCount(1);
  await expect(footer.locator('a[href^="tel:"], a[href^="mailto:"]')).toHaveCount(0);
  await expect(footer).not.toContainText("4228269");
  await expect(footer.getByRole("link", { name: "پەیوەندی", exact: true })).toHaveAttribute("href", "/ckb/contact");
  await expect(footer.getByRole("link", { name: "دەربارە", exact: true })).toHaveAttribute("href", "/ckb/about");
  for (const key of ["impressum", "privacy", "terms", "report"]) await expect(footer.locator(`a[href="/ckb/${key}"]`), key).toHaveCount(1);
  const m = await page.evaluate(() => {
    const f = document.querySelector("footer")!;
    const imgs = [...f.querySelectorAll("img")].map((i) => i.getBoundingClientRect().height);
    return { height: f.getBoundingClientRect().height, bottom: f.getBoundingClientRect().bottom + scrollY, doc: document.documentElement.scrollHeight, maxImg: Math.max(0, ...imgs), overflow: document.documentElement.scrollWidth > innerWidth };
  });
  expect(m.maxImg).toBeLessThanOrEqual(32); // small mark only, never the large logo
  expect(m.height).toBeLessThan(380);
  expect(Math.abs(m.doc - m.bottom)).toBeLessThanOrEqual(1); // always last on the page
  expect(m.overflow).toBe(false);
  // Every other main route: no footer, no horizontal overflow, and the legal pages reachable through the menu (two clicks).
  for (const route of MAIN_ROUTES.filter((r) => r !== "/ckb")) {
    await page.goto(route);
    await expect(page.locator("footer"), route).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), route).toBe(false);
    await page.getByRole("button", { name: "مێنیو" }).click();
    const legal = page.getByRole("dialog").getByRole("navigation", { name: "یاسایی" });
    for (const key of ["impressum", "privacy", "terms", "report"]) await expect(legal.locator(`a[href="/ckb/${key}"]`), `${route} ${key}`).toHaveCount(1);
    await page.getByRole("dialog").getByRole("button", { name: "داخستن" }).click();
  }
});

test("menu legal links open the page and close the menu", async ({ page }) => {
  await page.goto("/de/login");
  await page.getByRole("button", { name: "Menü" }).click();
  await page.getByRole("dialog").getByRole("navigation", { name: "Rechtliches" }).getByRole("link", { name: "Impressum", exact: true }).click();
  await expect(page).toHaveURL(/\/de\/impressum$/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("contact page: heading once, phone + email + WhatsApp, RTL; contact details only, no message form", async ({ page }) => {
  await page.goto("/ckb");
  await page.locator("footer").getByRole("link", { name: "پەیوەندی", exact: true }).click();
  await expect(page).toHaveURL(/\/ckb\/contact$/);
  const main = page.getByRole("main");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("پەیوەندیمان پێوە بکە");
  expect((await main.innerText()).split("پەیوەندیمان پێوە بکە").length - 1).toBe(1); // appears exactly once
  const phone = page.getByTestId("contact-phone");
  await expect(phone).toHaveAttribute("href", "tel:+491784228269");
  await expect(phone).toContainText("+49 178 4228269");
  await expect(phone).toHaveAccessibleName(/\+49 178 4228269/);
  expect(await phone.locator("bdi").evaluate((el) => getComputedStyle(el).direction)).toBe("ltr");
  expect(await main.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
  await expect(page.getByTestId("contact-email")).toHaveAttribute("href", "mailto:info@regaplatform.com");
  await expect(page.getByTestId("contact-whatsapp")).toHaveAttribute("href", "https://wa.me/491784228269");
  await phone.focus();
  await expect(phone).toBeFocused();

  // 96a00d3: the page offers phone, email and WhatsApp only; there is no message form any more.
  await expect(page.getByTestId("contact-form")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("homepage social section: configured official profiles only, official brand icons, safe external links", async ({ page }) => {
  await page.goto("/ckb");
  const section = page.getByTestId("social-section");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("لەگەڵ REGA بەردەوام بە");
  await expect(section).toContainText("نوێترین هەواڵ، خزمەتگوزاری و زانیارییەکانی REGA لە سۆشیال میدیا بەدوادا بگرە.");
  const links = section.getByRole("link");
  await expect(links).toHaveCount(2); // TikTok's configured URL is not on tiktok.com, so it is rejected and hidden
  const fb = section.getByRole("link", { name: "REGA لە Facebook (لە تابێکی نوێ دەکرێتەوە)" });
  const ig = section.getByRole("link", { name: "REGA لە Instagram (لە تابێکی نوێ دەکرێتەوە)" });
  await expect(fb).toHaveAttribute("href", "https://www.facebook.com/rega-e2e-test");
  await expect(ig).toHaveAttribute("href", "https://www.instagram.com/rega_e2e_test/");
  for (const l of [fb, ig]) {
    await expect(l).toHaveAttribute("target", "_blank");
    await expect(l).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(section.locator("a", { hasText: "TikTok" })).toHaveCount(0);
  // Official brand marks, unaltered (paths and colours from simple-icons).
  await expect(fb.locator("svg path")).toHaveAttribute("d", siFacebook.path);
  await expect(ig.locator("svg path")).toHaveAttribute("d", siInstagram.path);
  await expect(fb.locator("svg")).toHaveAttribute("fill", `#${siFacebook.hex}`);
  // Placement: last part of the main content, right before the footer.
  const after = await page.evaluate(() => {
    const s = document.querySelector('[data-testid="social-section"]')!.getBoundingClientRect();
    const f = document.querySelector("footer")!.getBoundingClientRect();
    const main = document.querySelector("main")!;
    return { inMain: main.contains(document.querySelector('[data-testid="social-section"]')), beforeFooter: s.bottom <= f.top + 1 };
  });
  expect(after).toEqual({ inMain: true, beforeFooter: true });
  // Keyboard: focusable with a visible focus outline.
  await fb.focus();
  await expect(fb).toBeFocused();
  expect(await fb.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("mobile menu: contact is the last item, once; close button works; RTL", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ckb");
  await page.getByRole("button", { name: "مێنیو" }).click();
  const menu = page.getByRole("dialog");
  await expect(menu).toBeVisible();
  const items = menu.getByRole("navigation", { name: "ناوبەری سەرەکی" }).getByRole("link");
  await expect(items).toHaveText(["سەرەتا", "پڕۆژە و خزمەتگوزاری", "خزمەتگوزارییەکان", "خزمەتگوزاریی پسپۆڕ", "شوێنەکان", "نزیک", "داواکاریی زیرەک", "یاریدەدەری REGA", "ڕێبەرەکان", "کۆمەڵگا", "دەربارە", "بۆ بازرگانان", "ڕێکخستنەکان", "چوونەژوورەوە", "پەیوەندی"]);
  await expect(items.last()).toHaveAttribute("href", "/ckb/contact");
  await expect(menu.getByRole("link", { name: "پەیوەندی", exact: true })).toHaveCount(1);
  expect(await menu.getByRole("navigation", { name: "ناوبەری سەرەکی" }).evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
  await menu.getByRole("button", { name: "داخستن" }).click();
  await expect(menu).toBeHidden();
  // The contact item leads to the contact page and closes the menu.
  await page.getByRole("button", { name: "مێنیو" }).click();
  await menu.getByRole("link", { name: "پەیوەندی", exact: true }).click();
  await expect(page).toHaveURL(/\/ckb\/contact$/);
  await expect(menu).toBeHidden();
});

test("approved layout: no AI card on the home page (REGA AI lives in the tab bar); tab bar on mobile only, mirrored in RTL", async ({ page, isMobile }) => {
  await page.goto("/de");
  await expect(page.getByTestId("home-ai-entry")).toHaveCount(0);
  const bar = page.getByRole("navigation", { name: "Schnellnavigation" });
  if (!isMobile) {
    await expect(bar).toBeHidden();
    return;
  }
  await expect(bar).toBeVisible();
  await expect(bar.getByRole("link")).toHaveCount(5);
  await expect(bar.locator('a[href="/de/ai"]')).toHaveCount(1);
  await expect(bar.getByRole("link", { name: "Startseite" })).toHaveAttribute("aria-current", "page");
  await bar.getByRole("link", { name: "Suchen" }).click();
  await expect(page).toHaveURL(/\/de\/search$/);
  // Pages without the footer end with a spacer the height of the bar, so the end of the content is never covered.
  const coveredSearch = await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    return document.querySelector("main")!.getBoundingClientRect().bottom > document.querySelector('[data-testid="bottom-nav"]')!.getBoundingClientRect().top + 1;
  });
  expect(coveredSearch).toBe(false);
  // Home: the footer reserves the bar's height, so its last line is never covered.
  await page.goto("/de");
  const covered = await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("footer > :last-child")!);
    return range.getBoundingClientRect().bottom > document.querySelector('[data-testid="bottom-nav"]')!.getBoundingClientRect().top;
  });
  expect(covered).toBe(false);
  await page.goto("/ckb");
  expect(await page.getByTestId("bottom-nav").evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
});

test("settings hub: language, dark mode switch (persisted), info and legal links; RTL", async ({ page }) => {
  await page.goto("/ckb/settings");
  const hub = page.getByTestId("settings-page");
  await expect(page.getByRole("heading", { level: 1, name: "ڕێکخستنەکان" })).toBeVisible();
  expect(await hub.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
  const toggle = page.getByTestId("theme-toggle");
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(hub.locator('a[href="/ckb/about"]')).toHaveCount(1);
  await expect(hub.locator('a[href="/ckb/privacy"]')).toHaveCount(1);
  await expect(hub.locator('a[href="/ckb/impressum"]')).toHaveCount(1);
  await hub.locator("summary").click();
  await expect(hub.getByTestId("language-list").getByRole("link")).not.toHaveCount(0);
});

test("expert services: five services, honest empty state, safety note; RTL", async ({ page }) => {
  await page.goto("/ckb/care");
  await expect(page.getByRole("heading", { level: 1, name: "خزمەتگوزاریی پسپۆڕ" })).toBeVisible();
  const care = page.getByTestId("care-page");
  expect(await care.evaluate((el) => getComputedStyle(el).direction)).toBe("rtl");
  for (const key of ["telemedicine", "pharmacy", "homeVisit", "legal", "professional"]) {
    await expect(care.locator(`#care-${key}`)).toHaveCount(1);
  }
  await expect(care.getByText("112")).toBeVisible();
});
