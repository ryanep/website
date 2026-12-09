/* eslint-disable testing-library/prefer-screen-queries */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const routes = ["/", "/blog/", "/now/", "/uses/", "/404.html"] as const;

const checkKeyboardNavigation = async (page: Page) => {
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page.goto(new URL(page.url()).pathname);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("banner").getByRole("link").first()
  ).toBeFocused();
  if ((page.viewportSize()?.width ?? 1280) < 640) {
    await page.keyboard.press("Tab");
    const menu = page.getByRole("banner").getByRole("button", { name: "Menu" });
    await expect(menu).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Navigation" });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Close menu" })
    ).toBeFocused();
  }
  for (const name of ["Home", "Blog", "Now", "Uses"]) {
    await page.keyboard.press("Tab");
    const link = page.getByRole("navigation").getByRole("link", { name });
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
    await expect(link).toHaveCSS("outline-style", "solid");
    await expect(link).toHaveCSS("outline-width", "2px");
    await expect(link).toHaveCSS("box-shadow", /rgb\(0, 0, 0\)/v);
  }
};

for (const colorScheme of ["light", "dark"] as const) {
  for (const viewport of [
    { height: 800, width: 1280 },
    { height: 800, width: 320 },
  ]) {
    test.describe(`${colorScheme} at ${viewport.width}px`, () => {
      test.use({ colorScheme, hasTouch: viewport.width === 320, viewport });

      for (const route of routes) {
        test(`${route} has no axe violations and fits the viewport`, async ({
          page,
        }) => {
          await page.goto(route);
          const results = await new AxeBuilder({ page }).analyze();
          expect(results.violations).toEqual([]);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth)
          ).toBeLessThanOrEqual(viewport.width);

          // Experience disclosure is conditional on the number of CMS items.
          if (route === "/") {
            const summary = page.locator("main details summary");
            if (await summary.isVisible()) {
              await summary.focus();
              await page.keyboard.press("Enter");
              await expect(page.locator("main details")).toHaveAttribute(
                "open",
                ""
              );
              const expanded = await new AxeBuilder({ page }).analyze();
              expect(expanded.violations).toEqual([]);
              await page.keyboard.press("Space");
              await expect(page.locator("main details")).not.toHaveAttribute(
                "open"
              );
            }
          }
          await page.goto(route);
          await checkKeyboardNavigation(page);
        });
      }

      test("a published blog post has no axe violations and fits the viewport", async ({
        page,
      }) => {
        await page.goto("/blog/");
        const post = page.locator("main article a").first();
        test.skip((await post.count()) === 0, "No published blog posts");
        await post.click();
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth)
        ).toBeLessThanOrEqual(viewport.width);
        await checkKeyboardNavigation(page);
      });
    });
  }
}

test("navigation identifies the current page inside a banner landmark", async ({
  page,
}) => {
  for (const [route, name] of [
    ["/", "Home"],
    ["/blog/", "Blog"],
    ["/now/", "Now"],
    ["/uses/", "Uses"],
  ]) {
    await page.goto(route);
    const nav = page.getByRole("banner").getByRole("navigation");
    await expect(nav.getByRole("link", { name })).toHaveAttribute(
      "aria-current",
      "page"
    );
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  }
});

test("404 offers a route back to the home page", async ({ page }) => {
  await page.goto("/404.html");
  await page.getByRole("main").getByRole("link", { name: /home/iv }).click();
  await expect(page).toHaveURL(/\/$/v);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Ryan Elliott-Potter"
  );
});

test("mobile navigation opens as a full-screen modal and restores focus", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ height: 800, width: 320 });
  await page.goto("/");
  const menu = page.getByRole("banner").getByRole("button", { name: "Menu" });
  await expect(menu).toBeVisible();
  const logo = page.getByRole("banner").getByRole("link").first();
  const logoBox = await logo.boundingBox();
  const iconBox = await menu.locator("svg:visible").boundingBox();
  const menuBox = await menu.boundingBox();
  expect(logoBox).not.toBeNull();
  expect(iconBox).not.toBeNull();
  expect(menuBox).not.toBeNull();
  if (logoBox && iconBox && menuBox) {
    expect(320 - (iconBox.x + iconBox.width)).toBeCloseTo(logoBox.x, 1);
    expect(iconBox.x + iconBox.width / 2).toBeCloseTo(
      menuBox.x + menuBox.width / 2,
      1
    );
    expect(menuBox.width).toBeGreaterThanOrEqual(44);
  }
  await expect(page.getByRole("navigation")).toHaveCount(0);
  const main = page.locator("main");
  const closedMainBox = await main.boundingBox();
  await menu.click();
  const panel = page.getByRole("dialog", { name: "Navigation" });
  await expect(panel).toBeVisible();
  expect(await panel.evaluate((element) => element.matches(":modal"))).toBe(
    true
  );
  const close = panel.getByRole("button", { name: "Close menu" });
  await expect(close).toBeFocused();
  const nav = panel.getByRole("navigation");
  await expect(nav).toBeVisible();
  await expect(panel).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(nav.getByRole("link", { name: "Blog" })).toHaveCSS(
    "color",
    "oklch(0.371 0 none)"
  );
  const panelBox = await panel.boundingBox();
  expect(panelBox).not.toBeNull();
  if (panelBox) {
    expect(panelBox.width).toBeCloseTo(320, 1);
    expect(panelBox.height).toBeCloseTo(800, 1);
  }
  expect(await main.boundingBox()).toEqual(closedMainBox);
  await main.focus();
  await expect(close).toBeFocused();
  await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute(
    "aria-current",
    "page"
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await menu.click();
  await expect(panel).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(nav.getByRole("link", { name: "Blog" })).toHaveCSS(
    "color",
    "oklch(0.87 0 none)"
  );
  const darkResults = await new AxeBuilder({ page }).analyze();
  expect(darkResults.violations).toEqual([]);
  await close.click();
  await expect(panel).toHaveCount(0);
  await expect(menu).toBeFocused();
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(menu).toBeFocused();
  await menu.click();
  await nav.getByRole("link", { name: "Blog" }).click();
  await expect(page).toHaveURL(/\/blog\/$/v);
  await expect(panel).toHaveCount(0);
});

test("mobile modal remains operable with reduced motion and enlarged text", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ height: 320, width: 320 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  const dialog = page.getByRole("dialog", { name: "Navigation" });
  await expect(dialog).toBeVisible();
  expect(
    await dialog.evaluate(
      (element) => element.getAnimations({ subtree: true }).length
    )
  ).toBe(0);
  expect(
    await dialog.evaluate((element) => element.scrollWidth)
  ).toBeLessThanOrEqual(320);
  const uses = dialog.getByRole("link", { name: "Uses" });
  await uses.focus();
  await expect(uses).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(menu).toBeFocused();
});

test("mobile navigation works without declarative invoker support", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(HTMLButtonElement.prototype, "commandForElement");
  });
  await page.setViewportSize({ height: 800, width: 320 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  // The fallback must work even when the declarative command has no effect.
  await menu.evaluate((element) => {
    element.removeAttribute("command");
  });
  await page.locator("#mobile-navigation button").evaluate((element) => {
    element.removeAttribute("command");
  });
  await menu.click();
  const dialog = page.getByRole("dialog", { name: "Navigation" });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close menu" });
  await expect(close).toBeFocused();
  await close.click();
  await expect(dialog).toHaveCount(0);
  await expect(menu).toBeFocused();
});

test("mobile navigation can be operated by touch without JavaScript", async ({
  baseURL,
  browser,
}) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    viewport: { height: 800, width: 320 },
  });
  const page = await context.newPage();
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.tap();
  const dialog = page.getByRole("dialog", { name: "Navigation" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close menu" }).tap();
  await expect(dialog).toHaveCount(0);
  await context.close();
});

test("mobile navigation closes when switching to the desktop layout", async ({
  page,
}) => {
  await page.setViewportSize({ height: 800, width: 320 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Navigation" });
  await expect(dialog).toBeVisible();
  await page.setViewportSize({ height: 800, width: 1280 });
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Home" })
  ).toBeFocused();
});

test("technology names can be revealed and dismissed on touch", async ({
  baseURL,
  browser,
}) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    viewport: { height: 800, width: 320 },
  });
  const page = await context.newPage();
  await page.goto("/");
  const section = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Technology" }),
  });
  const buttons = section.getByRole("button");
  expect(await buttons.count()).toBeGreaterThan(0);
  const first = buttons.first();
  const name = await first.getAttribute("aria-label");
  expect(name).toBeTruthy();
  const label = section.getByText(name ?? "", { exact: true });
  await expect(label).toBeHidden();
  await first.tap();
  await expect(label).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  await section.getByRole("heading", { name: "Technology" }).tap();
  await expect(label).toBeHidden();
  await context.close();
});

test("technology labels can be opened and dismissed with the keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Technology" }),
  });
  const button = section.getByRole("button").first();
  const name = await button.getAttribute("aria-label");
  expect(name).toBeTruthy();
  const label = section.getByText(name ?? "", { exact: true });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(label).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(label).toBeHidden();
  await expect(button).toBeFocused();
});

test("automatic decorative motion ends within five seconds", async ({
  page,
}) => {
  await page.goto("/");
  const drifts = page.locator(".drift");
  expect(await drifts.count()).toBeGreaterThan(0);
  for (const drift of await drifts.all()) {
    const animations = await drift.evaluate((element) =>
      element
        .getAnimations()
        .map((animation) => animation.effect?.getComputedTiming().endTime)
    );
    for (const endTime of animations) {
      expect(endTime).toBeLessThanOrEqual(5000);
    }
  }
});

test("reduced motion disables decorative animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(
    await page
      .locator(".bubble")
      .evaluateAll(
        (elements) =>
          elements.flatMap((element) =>
            element.getAnimations({ subtree: true })
          ).length
      )
  ).toBe(0);
});

test("forced colours keep keyboard focus visible", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS("outline-style", "solid");
  await expect(skipLink).toHaveCSS("outline-width", "2px");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const home = page.getByRole("navigation").getByRole("link", { name: "Home" });
  await expect(home).toBeFocused();
  await expect(home).toHaveCSS("outline-style", "solid");
  await expect(home).toHaveCSS("outline-width", "2px");
});

test("hero text remains readable with enlarged text", async ({ page }) => {
  await page.setViewportSize({ height: 800, width: 320 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  const heading = page.getByRole("heading", { level: 1 });
  const hero = heading.locator("..").locator("..").locator("..");
  const text = hero.getByText("Full-stack JavaScript Developer");
  const headingBox = await heading.boundingBox();
  const textBox = await text.boundingBox();
  const heroBox = await hero.boundingBox();
  if (!headingBox || !textBox || !heroBox) {
    throw new Error("Hero and its text must be visible");
  }
  expect(headingBox.y).toBeGreaterThanOrEqual(heroBox.y);
  expect(textBox.y + textBox.height).toBeLessThanOrEqual(
    heroBox.y + heroBox.height
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(320);
});

test("project cards allow text to reflow alongside their icons", async ({
  page,
}) => {
  await page.setViewportSize({ height: 800, width: 320 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  const projects = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Personal projects" }),
  });
  const cards = projects.getByRole("article");
  for (const card of await cards.all()) {
    const heading = card.getByRole("heading", { level: 3 });
    const width = await heading.evaluate(
      (element) => element.getBoundingClientRect().width
    );
    expect(width).toBeGreaterThanOrEqual(128);
  }
});
