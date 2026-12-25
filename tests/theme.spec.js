import { test, expect } from "@playwright/test";

// Dark and light mode. Each test sets the device theme itself, so the "-light"
// projects skip this file (see playwright.config.js).

const DARK = "rgb(5, 10, 24)";
const LIGHT = "rgb(245, 248, 253)";
const PAGES = ["/", "/courses", "/courses/basic-electronics", "/courses/robotics-sports-training", "/services",
  "/services/robotics-lab-setup", "/products", "/success-stories", "/about", "/careers", "/contact", "/terms"];

const background = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const toggle = (page) => page.getByRole("button", { name: /Switch to (light|dark) mode/ });
/** The colour the browser uses for its toolbar: first tag that matches. */
const toolbar = (page) => page.evaluate(() =>
  [...document.querySelectorAll("meta[name=theme-color]")].find((m) => !m.media || matchMedia(m.media).matches)?.content.toUpperCase());

function collectErrors(page) {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

test("first visit follows the device and keeps following it", async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/about");
  expect(await background(page)).toBe(LIGHT);
  await expect(page.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => background(page)).toBe(DARK);
  expect(await toolbar(page)).toBe("#050A18");
  expect(errors).toEqual([]);
});

test("a saved choice wins, stays on every page and never flashes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.emulateMedia({ reducedMotion: "reduce" }); // no gliding to the footer while the test clicks
  await page.goto("/about");
  await toggle(page).focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => background(page)).toBe(LIGHT);
  await expect(toggle(page)).toHaveAccessibleName("Switch to dark mode");
  await expect(toggle(page)).toBeFocused();
  expect(await toolbar(page)).toBe("#F5F8FD");

  // Another page through a link, then by loading it again.
  await page.locator("footer").getByRole("link", { name: "Contact Us" }).click();
  await page.waitForURL("**/contact");
  expect(await background(page)).toBe(LIGHT);
  expect(await toolbar(page)).toBe("#F5F8FD");

  // Record the theme from the first moment there is a body.
  await page.addInitScript(() => {
    window.__seen = new Set();
    const look = () => {
      if (document.body) window.__seen.add(getComputedStyle(document.body).backgroundColor);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  const errors = collectErrors(page);
  await page.goto("/courses", { waitUntil: "load" });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => [...window.__seen])).toEqual([LIGHT]);
  expect(errors).toEqual([]);
});

test("the menu option goes back to the device setting", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/about");
  await toggle(page).click();
  await expect.poll(() => background(page)).toBe(LIGHT);
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Toggle menu" }).click();
  const option = page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Use device setting" });
  await expect(option).toHaveAttribute("aria-pressed", "false");
  await option.click();
  await expect.poll(() => background(page)).toBe(DARK);
  await expect(option).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  expect(await background(page)).toBe(DARK);
});

test("a page loaded with a saved choice survives clearing it and following links", async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" }); // no gliding to the footer while the test clicks
  await page.addInitScript(() => sessionStorage.seeded || localStorage.setItem("theme", sessionStorage.seeded = "light"));
  await page.goto("/about");
  await page.waitForLoadState("networkidle");

  // The toolbar keeps the saved colour on the next page.
  await page.locator("footer").getByRole("link", { name: "Contact Us" }).click();
  await page.waitForURL("**/contact");
  await expect.poll(() => toolbar(page)).toBe("#F5F8FD");

  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Use device setting" }).click();
  await expect.poll(() => background(page)).toBe(DARK);
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "About" }).first().click();
  await page.waitForURL("**/about");
  await expect(page.locator("h1")).toBeVisible();
  await expect.poll(() => toolbar(page)).toBe("#050A18");
  expect(errors).toEqual([]);
});

test("reloading Home further down gives a header that matches the page below", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  // The scroll position is restored before the page's scripts are ready.
  await page.addInitScript(() => {
    const add = window.addEventListener;
    window.addEventListener = function (type, ...rest) { if (type !== "scroll") add.call(window, type, ...rest); };
  });
  let release;
  const scrolled = new Promise((resolve) => { release = resolve; });
  await page.route("**/_next/static/**/*.js*", async (route) => { await scrolled; await route.continue(); });
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForSelector("footer", { state: "attached" });
  await page.evaluate(() => window.scrollTo({ top: 2000, behavior: "instant" }));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  release();
  // A busy computer can need many seconds to start the page.
  await expect.poll(() => page.evaluate(() => Boolean(document.querySelector("nav").closest(".theme-dark"))), { timeout: 20000 }).toBe(false);
});

test("the logo is white on dark and navy on light, also on Home's dark top", async ({ page }) => {
  const WHITE = "rgb(255, 255, 255)";
  const NAVY = "rgb(6, 24, 70)";
  // The footer repeats the header's drawing: read the colour each one stands on.
  const ink = (area) => page.locator(`${area} svg`).first().evaluate((svg) => {
    const probe = svg.parentElement.appendChild(document.createElement("i"));
    probe.style.color = "var(--logo-ink)";
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  });
  const drawn = () => page.locator("#ds-logo path").first().evaluate((path) => getComputedStyle(path).fill);

  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect([await drawn(), await ink("footer")]).toEqual([WHITE, NAVY]);
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
  await expect.poll(drawn).toBe(NAVY);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(drawn).toBe(WHITE);

  await toggle(page).click();
  await expect.poll(() => ink("footer")).toBe(WHITE);
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
  await expect(page.locator("nav").first()).not.toHaveClass(/theme-dark/);
  expect(await drawn()).toBe(WHITE);
  await toggle(page).click();
  await expect.poll(drawn).toBe(NAVY);
});

test("the logo has the right colour without JavaScript", async ({ browser }) => {
  for (const [colorScheme, fill] of [["light", "rgb(6, 24, 70)"], ["dark", "rgb(255, 255, 255)"]]) {
    const page = await browser.newPage({ javaScriptEnabled: false, colorScheme });
    await page.goto("/about");
    await expect(page.locator("#ds-logo path").first()).toHaveCSS("fill", fill);
    await page.close();
  }
});

test("works when the browser blocks storage", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  const errors = collectErrors(page);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/about");
  expect(await background(page)).toBe(LIGHT);
  await toggle(page).click();
  await expect.poll(() => background(page)).toBe(DARK);
  expect(errors).toEqual([]);
});

test("without JavaScript the device setting is used and the button is hidden", async ({ browser }) => {
  for (const [colorScheme, expected] of [["light", LIGHT], ["dark", DARK]]) {
    const context = await browser.newContext({ javaScriptEnabled: false, colorScheme });
    const page = await context.newPage();
    await page.goto("/about");
    // evaluate() still works with page scripts switched off.
    expect(await background(page)).toBe(expected);
    await expect(page.locator("header, nav").first().getByRole("button", { name: /Switch to/ })).toHaveCount(0);
    await context.close();
  }
});

test("changing the theme moves nothing", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const path of ["/", "/courses", "/contact"]) {
    await page.goto(path);
    // Wait for the entrance animations: the same positions half a second apart.
    await page.waitForTimeout(1500);
    const positions = () => page.evaluate(() => [...document.querySelectorAll("main *")].map((el) => el.getBoundingClientRect().y).join());
    await expect.poll(async () => { const first = await positions(); await page.waitForTimeout(500); return first === await positions(); }).toBe(true);
    // Measured in one step, so animations cannot move anything in between.
    const moved = await page.evaluate(() => {
      const boxes = () => [...document.querySelectorAll("nav *, main *, footer *")]
        .filter((el) => !el.closest("svg, [data-theme-toggle]"))
        .map((el) => { const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round).join(); });
      const before = boxes();
      document.querySelector("[data-theme-toggle]").click();
      const after = boxes();
      return after.filter((b, i) => b !== before[i]).concat(after.length === before.length ? [] : "count changed");
    });
    expect(moved).toEqual([]);
    expect(await background(page)).toBe(LIGHT);
    await toggle(page).click();
  }
});

test("the Home hero stays dark, the rest of the page follows the theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const colour = (selector) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await colour("main .theme-dark")).toBe(DARK);
  expect(await background(page)).toBe(LIGHT);
});

for (const width of [320, 344, 360, 375, 390, 768, 861, 960, 961, 1024, 1099, 1100, 1199, 1200, 1280, 1440, 1920]) {
  test(`the header fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/about");
    await page.waitForTimeout(900);
    const problems = await page.evaluate(() => {
      const bar = document.querySelector("[class*=navInner]");
      const box = (el) => el.getBoundingClientRect();
      const found = [];
      const items = [...bar.querySelectorAll("a, button")].filter((el) => box(el).width && getComputedStyle(el).visibility !== "hidden");
      const edge = box(bar);
      items.forEach((el, i) => {
        const name = el.textContent.trim() || el.getAttribute("aria-label");
        const b = box(el);
        if (b.left < edge.left || b.right > edge.right) found.push(`${name} leaves the bar`);
        if (el.matches("button, [class*=whatsapp]") && Math.min(b.width, b.height) < 43.5) found.push(`${name} is ${b.width}x${b.height}`);
        const next = items[i + 1] && box(items[i + 1]);
        if (next && next.left < b.right - 0.5) found.push(`${name} touches the next item`);
        if (b.height > 50) found.push(`${name} wraps`);
      });
      if (edge.height > 70) found.push(`bar is ${edge.height}px high`);
      return found;
    });
    expect(problems).toEqual([]);
    await expect(page.getByRole("link", { name: "DS Inventek", exact: true }).first()).toBeVisible();
    // The full menu is there from 1100px, the menu button below that. Asked from
    // the browser: WebKit does not count its scroll bar.
    const full = await page.evaluate(() => matchMedia("(min-width: 1100px)").matches);
    await expect(page.locator("nav").first().getByRole("link", { name: "Careers", exact: true })).toBeVisible({ visible: full });
  });
}

/**
 * Text contrast on the real page. Skips text on photos and gradients, whose
 * colours are checked in lib/__tests__/theme.test.js and by eye.
 */
function lowContrast() {
  const parse = (c) => { const n = c.match(/[\d.]+/g).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; };
  const over = (f, b) => f.slice(0, 3).map((c, i) => c * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = (c) => { const [r, g, b] = c.map((x) => (x / 255 <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const found = new Set();
  for (const el of document.querySelectorAll("body *")) {
    // Only text with letters or digits: the faint quotation mark in the testimonials is decoration.
    if (![...el.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent)) || el.closest("svg, script, style, noscript")) continue;
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    if (box.width < 2 || box.height < 2 || style.visibility === "hidden" || style.color === "rgba(0, 0, 0, 0)" || /text/.test(style.webkitBackgroundClip)) continue;
    const layers = [];
    let skip = false, opacity = 1;
    for (let node = el; node; node = node.parentElement) {
      const s = getComputedStyle(node);
      opacity *= Number(s.opacity);
      if (/url\(/.test(s.backgroundImage)) { skip = true; break; }
      const stops = s.backgroundImage.match(/rgba?\([^)]*\)/g) || [];
      if (stops.length) layers.push(stops.map(parse));
      const c = parse(s.backgroundColor);
      if (c[3]) layers.push([c]);
      // The header lies over the dark hero without being inside it.
      if (c[3] === 1 || node.classList.contains("theme-dark")) break;
    }
    if (skip || opacity < 0.1) continue;
    // Worst case over every colour of each gradient.
    // The page colour of this area: .theme-dark areas have their own.
    let backs = [parse(getComputedStyle(el).getPropertyValue("--page-rgb"))];
    for (const layer of layers.reverse()) backs = layer.flatMap((c) => backs.map((b) => over(c, b))).slice(0, 64);
    const size = parseFloat(style.fontSize);
    const needed = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
    for (const back of backs) {
      const text = parse(style.color);
      const [a, b] = [lum(over([...text.slice(0, 3), text[3] * opacity], back)), lum(back)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      if (ratio < needed - 0.05) { found.add(`${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}`); break; }
    }
  }
  return [...found];
}

for (const colorScheme of ["dark", "light"]) {
  test(`text is easy to read on every page in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const problems = {};
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.addStyleTag({ content: ".cv-auto { content-visibility: visible !important } main *, nav * { opacity: 1 !important }" });
      await page.waitForTimeout(600);
      const found = await page.evaluate(lowContrast);
      if (found.length) problems[path] = found;
    }
    expect(problems).toEqual({});
  });
}

test("the header and the cards are frosted glass", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about");
  for (const part of ["[class*=navInner]", "main .glass-card"]) {
    const blur = await page.locator(part).first().evaluate((el) => {
      const style = getComputedStyle(el);
      return style.backdropFilter || style.webkitBackdropFilter;
    });
    expect(blur, part).toContain("blur(");
  }
});
