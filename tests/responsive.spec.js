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
  "/products",
  "/success-stories",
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
    [1099, 800], [1100, 800], [1199, 800], [1200, 800],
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
  await page.emulateMedia({ reducedMotion: "reduce" }); // no gliding to the footer while the test clicks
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

test("the WhatsApp speech bubble is the button itself, and every one opens our chat", async ({ page, context }) => {
  await context.route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/html", body: "chat" }));
  const plain = (link) => link.evaluate((el) => {
    const s = getComputedStyle(el);
    return [s.backgroundColor, s.backgroundImage, s.borderTopWidth, s.boxShadow].join(" ");
  });
  for (const [width, location, min, max] of [[360, "header", 38, 40], [1100, "header", 38, 40], [1920, "floating_button", 56, 64]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact");
    const link = page.locator(`[data-location=${location}]:visible`);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAccessibleName("Chat with us on WhatsApp");
    expect(await plain(link), `nothing behind it at ${width}px`).toBe("rgba(0, 0, 0, 0) none 0px none");
    const [area, bubble] = [await link.boundingBox(), await link.locator("[data-whatsapp=bubble]").boundingBox()];
    expect(Math.min(area.width, area.height), `area to tap at ${width}px`).toBeGreaterThanOrEqual(43.5);
    expect(bubble.width).toBeGreaterThanOrEqual(min);
    expect(bubble.width).toBeLessThanOrEqual(max);
    for (const [side, size] of [["x", "width"], ["y", "height"]]) {
      expect(bubble[side] + bubble[size] / 2, `in the middle at ${width}px`).toBeCloseTo(area[side] + area[size] / 2, 0);
    }
    // In the footer and on the page: as large as the circles beside it.
    for (const row of await page.locator("[class*=socialIcons]").all()) {
      const sizes = await row.locator("a").evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().width)));
      expect(new Set(sizes).size, `social icons at ${width}px`).toBe(1);
      expect(Math.round((await row.locator("[data-whatsapp=bubble]").boundingBox()).width)).toBe(sizes[0]);
    }
    const chat = context.waitForEvent("page");
    await link.click();
    const opened = await chat;
    await opened.waitForURL(/^https:\/\/wa\.me\/919894664933\?text=/);
    await opened.close();
  }
  for (const path of ["/courses", "/courses/basic-electronics", "/courses/robotics-sports-training", "/products", "/contact"]) {
    await page.goto(path);
    const links = await page.locator("a").evaluateAll((all) => all.filter((el) => el.querySelector("[data-whatsapp]") || /whatsapp/i.test(el.textContent + (el.ariaLabel || ""))).map((el) => el.href));
    expect(links.length, path).toBeGreaterThan(1);
    for (const href of links) expect(href, path).toMatch(/^https:\/\/wa\.me\/919894664933(\?|$)/);
  }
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

test("the logo is part of the page: no file to wait for, right size, right name", async ({ page, request }) => {
  const html = await (await request.get("/about")).text();
  expect(html.match(/<nav[\s\S]*?<\/nav>/)[0]).toContain('id="ds-logo"');
  const logoFiles = [];
  page.on("request", (r) => /logo/i.test(r.url()) && logoFiles.push(r.url()));
  for (const width of [320, 390, 960, 1099, 1100, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/about");
    for (const [area, height] of [["nav", 46], ["footer", 64]]) {
      const link = page.locator(area).first().getByRole("link", { name: "DS Inventek", exact: true });
      const box = await link.locator("svg").boundingBox();
      expect(Math.round(box.height), `${area} at ${width}px`).toBe(height);
      expect(box.width / box.height, `${area} at ${width}px: not stretched`).toBeCloseTo(1058 / 482, 1);
    }
    // The bar is as high as it was with the old, smaller logo.
    const bar = await page.locator("[class*=navInner]").first().boundingBox();
    expect(bar.height, `bar at ${width}px`).toBeLessThanOrEqual(width >= 1100 ? 64 : 56);
  }
  expect(logoFiles).toEqual([]);
});
