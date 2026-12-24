// Guards for the speed work: the page shows without waiting for scripts, and
// the heavy 3D code stays away from devices that should not get it.
import { test, expect } from "@playwright/test";

const THREE = /three\.module|WebGLRenderer/;

/** Loads a page, scrolls a little (which starts the robot) and reports what it fetched. */
async function robotOn(page, path) {
  const scripts = [];
  page.on("response", async (res) => {
    if (res.request().resourceType() === "script") scripts.push(res.text().then((t) => THREE.test(t), () => false));
  });
  await page.goto(path, { waitUntil: "load" });
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  await page.waitForFunction(() => {
    const robot = document.querySelector("[data-robot]");
    return !robot || robot.dataset.still || robot.dataset.ready || getComputedStyle(robot).display === "none";
  }, null, { timeout: 20_000 });
  await page.waitForTimeout(500);
  const wrap = page.locator("[data-robot]");
  return { loaded3d: (await Promise.all(scripts)).some(Boolean), still: await wrap.getAttribute("data-still") };
}

test.describe("the 3D robot", () => {
  test("is a still drawing on phones", async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    expect(await robotOn(page, "/")).toEqual({ loaded3d: false, still: "arm" });
    await page.close();
  });

  test("is a still drawing for people who prefer reduced motion", async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    expect(await robotOn(page, "/courses")).toEqual({ loaded3d: false, still: "rover" });
    await page.close();
  });

  test("is a still drawing with data saver on", async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
    expect(await robotOn(page, "/courses")).toEqual({ loaded3d: false, still: "rover" });
    await page.close();
  });

  test("is not fetched on Home before the visitor scrolls", async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const scripts = [];
    page.on("response", (res) => { if (res.request().resourceType() === "script") scripts.push(res.text().catch(() => "")); });
    await page.goto("/", { waitUntil: "networkidle" });
    expect((await Promise.all(scripts)).some((t) => THREE.test(t))).toBe(false);
    await page.close();
  });
});

test("nothing on the first screen waits for scripts, and parts below slide in", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const path of ["/", "/courses", "/about", "/contact", "/success-stories"]) {
    await page.goto(path, { waitUntil: "load" });
    // Until the observer has looked at every marked part, nothing may be hidden on screen.
    await page.waitForFunction(() => document.querySelector('[data-reveal-state="wait"]'));
    const hiddenOnScreen = await page.evaluate(() => [...document.querySelectorAll('[data-reveal-state="wait"]')]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.height && r.top < innerHeight && r.bottom > 0; }).length);
    expect(hiddenOnScreen, path).toBe(0);

    const part = page.locator('[data-reveal-state="wait"]').first();
    const handle = await part.elementHandle();
    await handle.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy({ top: 150, behavior: "instant" }));
    await expect.poll(() => handle.evaluate((el) => getComputedStyle(el).opacity), path).toBe("1");
  }
  await page.close();
});

test("only one picture per page is fetched ahead of the rest", async ({ request }) => {
  for (const path of ["/", "/courses", "/about", "/services", "/courses/basic-electronics", "/products", "/success-stories"]) {
    const html = await (await request.get(path)).text();
    expect((html.match(/<link rel="preload" as="image"/g) || []).length, path).toBeLessThanOrEqual(1);
  }
});
