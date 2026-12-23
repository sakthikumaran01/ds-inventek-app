import { test, expect } from "@playwright/test";

// Same layouts as pages in PAGES, so a shorter list of sizes is enough.
const SIMILAR_PAGES = [
  "/courses/balance-bot",
  "/courses/crazyflie-drone",
  "/courses/mechdog",
  "/services/edutech-curriculum",
  "/services/experience-zone",
  "/services/online-courses",
  "/services/inperson-training",
  "/terms",
  "/refund-policy",
];

const PAGES = [
  "/",
  "/about",
  "/courses",
  "/courses/basic-electronics",
  "/courses/quad-bot",
  "/courses/advanced-robotics",
  "/courses/dogzilla",
  "/courses/robotics-sports-training",
  "/services",
  "/services/robotics-lab-setup",
  "/careers",
  "/contact",
  "/privacy-policy",
];

// Phones, foldables, tablets, laptops and TVs, plus each side of every breakpoint.
const SIZES = {
  phones: [
    [320, 568], [344, 882], [360, 640], [375, 667], [390, 844], [412, 915], [430, 932],
    [480, 800], [481, 800], [667, 375], [844, 390],
  ],
  "tablets and small laptops": [
    [640, 900], [641, 900], [744, 1133], [768, 1024], [820, 1180], [860, 900], [861, 900],
    [960, 540], [961, 800], [1024, 768], [1024, 1366], [1025, 768],
  ],
  "laptops, monitors and TVs": [
    [1280, 720], [1366, 768], [1440, 900], [1499, 800], [1500, 800], [1536, 864],
    [1920, 1080], [2560, 1440], [3440, 1440], [3840, 2160],
  ],
};

const SIMILAR_SIZES = [[320, 568], [360, 640], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];

/**
 * Everything wrong with the layout at the current size. Looks at each element's
 * real position, so `overflow-x: hidden` on the page cannot hide a problem.
 */
function findLayoutProblems() {
  const width = document.documentElement.clientWidth;
  const problems = new Set();
  const name = (el) => `${el.tagName.toLowerCase()} "${(el.textContent || el.name || "").trim().slice(0, 30)}"`;

  if (document.documentElement.scrollWidth > width) {
    problems.add(`page scrolls sideways (${document.documentElement.scrollWidth} > ${width})`);
  }

  // Not measured: fixed layers, hidden or decorative parts, cards inside a row
  // that scrolls sideways on purpose, and anything still waiting to slide in.
  const ignored = (el) => {
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.position === "fixed" || style.visibility === "hidden" || Number(style.opacity) === 0) return true;
      if (node.hasAttribute("inert") || node.getAttribute("aria-hidden") === "true") return true;
      if (node !== el && /auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth + 1) return true;
    }
    return false;
  };

  for (const el of document.querySelectorAll("body *")) {
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height || el.closest("svg")) continue;
    const field = el.matches("input:not([type=checkbox]), select, textarea");
    const hasText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    const control = el.matches("a[href], button, summary, input, select, textarea");
    if ((!field && !hasText && !control) || ignored(el)) continue;

    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    if (box.right > width + 1 || box.left < -1) {
      problems.add(`${name(el)} runs off the screen (${Math.round(box.left)} to ${Math.round(box.right)} of ${width})`);
    }
    if (field && size < 16) problems.add(`${name(el)} has ${size}px field text`);
    if (hasText && size < 13) problems.add(`${name(el)} has ${size}px text`);
    if (control && style.display !== "inline") {
      const main = field || el.matches("button, summary, [class*=btn-]");
      if (Math.min(box.width, box.height) < (main ? 43.5 : 23.5)) {
        problems.add(`${name(el)} is only ${Math.round(box.width)}x${Math.round(box.height)} to tap`);
      }
    }
  }
  return [...problems];
}

const CASES = [
  ...PAGES.flatMap((path) => Object.entries(SIZES).map(([group, sizes]) => [path, group, sizes])),
  ...SIMILAR_PAGES.map((path) => [path, "the main sizes", SIMILAR_SIZES]),
];

for (const [path, group, sizes] of CASES) {
  test(`${path} fits ${group}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // The 3D drawing is decoration and very slow to resize in a test browser.
    await page.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return /webgl/.test(type) ? null : getContext.call(this, type, ...rest);
      };
    });
    await page.setViewportSize({ width: sizes[0][0], height: sizes[0][1] });
    // Photo areas are reserved, so there is no need to wait for the photos.
    expect((await page.goto(path, { waitUntil: "domcontentloaded" })).status()).toBe(200);
    await page.waitForTimeout(700); // entrance animations
    const failures = [];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.waitForFunction((w) => window.innerWidth === w, width);
      let problems = await page.evaluate(findLayoutProblems);
      // Something may still be sliding into place: only what stays wrong counts.
      for (let look = 0; problems.length && look < 5; look++) {
        await page.waitForTimeout(500);
        problems = await page.evaluate(findLayoutProblems);
      }
      failures.push(...problems.map((p) => `${width}x${height}: ${p}`));
    }
    expect(failures).toEqual([]);
  });
}

test("no page hides sideways overflow on html or body", async ({ page }) => {
  await page.goto("/careers");
  const values = await page.evaluate(() =>
    [document.documentElement, document.body].map((el) => getComputedStyle(el).overflowX));
  expect(values).toEqual(["visible", "visible"]);
});

for (const [width, height] of [[375, 667], [375, 812], [390, 844], [768, 1024], [1024, 768], [1280, 600], [1366, 768]]) {
  test(`Home shows the whole main button without scrolling at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.waitForTimeout(1500); // entrance animation
    const button = page.locator("main a[class*=btn-]").first();
    await expect(button).toBeInViewport({ ratio: 1 });
  });
}

for (const [width, height] of [[390, 844], [667, 375], [320, 568]]) {
  test(`menu works by keyboard and reaches every item at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/about");
    await page.waitForTimeout(800);
    const burger = page.getByRole("button", { name: "Toggle menu" });
    await burger.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    await page.waitForTimeout(900); // slide-in
    for (const link of await menu.getByRole("link").all()) {
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeInViewport({ ratio: 0.99 });
    }
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(burger).toBeFocused();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  });
}

test("the menu left open with the Back button stays closed", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "About Us" }).click();
  await page.waitForURL("**/about");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await page.goBack();
  await expect(menu).toBeHidden();
  await page.goForward();
  await page.waitForURL("**/about");
  await page.waitForTimeout(500);
  await expect(menu).toBeHidden();
});

test.describe("Courses page", () => {
  test("section links stay small, jump below the bars and mark the current section", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/courses");
    await page.waitForTimeout(800);
    const nav = page.getByRole("navigation", { name: "On this page" });
    for (const name of ["Stages", "Enrolment", "FAQ"]) {
      const link = nav.getByRole("link", { name });
      await link.focus();
      await page.keyboard.press("Enter");
      await expect(link).toHaveAttribute("aria-current", "true");
      await expect(link).toBeInViewport({ ratio: 0.99 });
      await expect.poll(async () => {
        const id = (await link.getAttribute("href")).slice(1);
        const top = await page.evaluate((i) => document.getElementById(i).getBoundingClientRect().top, id);
        const bar = await nav.boundingBox();
        return Math.abs(top - (bar.y + bar.height));
      }).toBeLessThan(4);
    }
    const bar = await nav.boundingBox();
    expect(bar.y + bar.height).toBeLessThanOrEqual(568 * 0.2);
  });

  for (const width of [390, 912, 1280]) {
    test(`the section links stick right below the header at ${width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/courses#faq");
      await page.waitForTimeout(800);
      const links = await page.getByRole("navigation", { name: "On this page" }).boundingBox();
      const header = await page.locator("[class*=navInner]").boundingBox();
      expect(Math.abs(links.y - (header.y + header.height))).toBeLessThan(6);
    });
  }

  test("section links are hidden on a phone held sideways", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto("/courses");
    await expect(page.locator("nav[aria-label='On this page']")).toBeHidden();
  });

  test("on phones no robot drawing sits behind the text, and photo cards are never blank", async ({ page }) => {
    await page.route("**/_next/image**", (route) => route.abort()); // photos that never arrive
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/courses");
    await expect(page.locator("[data-robot]")).toHaveCount(1);
    await expect(page.locator("[data-robot]")).toBeHidden();
    const cards = page.locator("a[class*=courseCardBg]");
    expect(await cards.count()).toBeGreaterThan(2);
    for (const card of await cards.all()) await expect(card.locator("[class*=holo] svg")).toBeVisible();
  });

  test("FAQ answers open by keyboard and are complete", async ({ page }) => {
    await page.goto("/courses");
    const first = page.locator("#faq details").first();
    await expect(first.locator("p")).toBeHidden();
    await first.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(first.locator("p")).toBeVisible();
  });

  test("a link to a closed answer opens it, where the browser supports that", async ({ page, browserName }) => {
    await page.goto("/courses#faq-5");
    const opened = await page.locator("#faq details").nth(4).evaluate((el) => el.open);
    test.info().annotations.push({ type: "opens closed content", description: `${browserName}: ${opened}` });
    if (browserName === "chromium") expect(opened).toBe(true);
  });

  test("course descriptions are not cut on phones", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/courses");
    const cut = await page.locator("[class*=courseDesc]").evaluateAll((els) =>
      els.filter((el) => el.scrollHeight > el.clientHeight + 2).length);
    expect(cut).toBe(0);
  });
});

test("stage page: Season 1 is open, the others show name, theme and build", async ({ page }) => {
  await page.route("**/api/course-access", (route) => route.fulfill({ json: { unlocked: true } }));
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/courses/basic-electronics");
  const seasons = page.locator("details[id^='season-']");
  await expect(seasons.first()).toHaveAttribute("open", "");
  expect(await seasons.count()).toBeGreaterThan(1);
  for (const season of (await seasons.all()).slice(1)) {
    await expect(season).not.toHaveAttribute("open", "");
    await expect(season.locator("summary")).toContainText(/Season \d · .+ — .+Builds: .+/);
  }
});

test("WhatsApp button steps aside while a field is in use", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/contact");
  await page.waitForTimeout(800);
  const button = page.locator("[data-location=floating_button]").first();
  await expect(button).toBeVisible();
  await page.locator("main input[name=name]").focus();
  await expect(button).toBeHidden();
});

test("the page does not jump when the label font arrives late", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chrome reports layout shifts");
  test.slow();
  await page.route(/\.woff2/, async (route) => {
    // The two main fonts are preloaded (".p." in the name); only the label font is late.
    if (!route.request().url().includes(".p.")) await new Promise((done) => setTimeout(done, 700));
    await route.continue().catch(() => {});
  });
  await page.addInitScript(() => {
    window.jumps = 0;
    new PerformanceObserver((list) => list.getEntries().forEach((e) => { window.jumps += e.value; })).observe({ type: "layout-shift", buffered: true });
  });
  await page.setViewportSize({ width: 412, height: 823 });
  for (const path of ["/courses/advanced-robotics", "/services/experience-zone", "/services/online-courses", "/services/inperson-training"]) {
    await page.goto(path);
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => document.fonts.check('13px "Share Tech Mono"')), path).toBe(true);
    expect(await page.evaluate(() => window.jumps), path).toBeLessThan(0.02);
  }
});

test("the header logo loads at once, but is not announced ahead of the main photo", async ({ page, request }) => {
  for (const path of ["/", "/about"]) {
    const html = await (await request.get(path)).text();
    // The first logo in the page is the header's; the footer's comes later and may wait.
    const logo = html.match(/<img[^>]*logo\.png[^>]*>/)[0];
    expect(logo, path).toContain('loading="eager"');
    expect(logo, path).not.toMatch(/fetchpriority="high"/i);
    // No preload for it in the head: it would stand before the main photo's.
    expect(html.split("</head>")[0], path).not.toContain("logo.png");
    expect((html.match(/<link rel="preload" as="image"/g) || []).length, path).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 412, height: 823 });
  await page.goto("/about", { waitUntil: "load" });
  const logo = page.locator("nav img").first();
  // A picture that may wait is often still missing at this moment; this one never is.
  expect(await logo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  // Its wrapper takes no room: the logo keeps its size and stands beside the name.
  expect(await logo.evaluate((img) => getComputedStyle(img.parentElement).display)).toBe("contents");
  const [box, name] = await logo.evaluate((img) => [img, img.closest("a").querySelector("span")].map((el) => el.getBoundingClientRect().toJSON()));
  expect([Math.round(box.width), Math.round(box.height)]).toEqual([34, 34]);
  expect(name.x).toBeGreaterThan(box.x + box.width);
  expect(Math.abs(name.y + name.height / 2 - (box.y + box.height / 2))).toBeLessThan(2);
});
