import { test, expect, chromium } from "@playwright/test";
import { CHROME_WITHOUT_CHIP, noGraphicsChip, watchWebgl, webglGiven } from "./graphics";

// /products on a computer without a graphics chip, or without WebGL at all: no 3D.
// The page shows its finished pictures at once, and everything that needs no 3D still
// works. With a graphics chip the rule lets every scene through: the last test here.
// What the scenes then do is tested in product-demos.spec.js.

const LED = "[aria-labelledby=led-demo-title]", BLOCKS = "[aria-labelledby=block-demo-title]", SPORTS = "[aria-labelledby=sports-preview-title]";
const SORRY = "This device cannot show the preview.";

/** What such a visitor gets: four pictures, an LED demo and a block demo that work, and an honest sports preview. */
async function picturesAndWorkingDemos(page) {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  const still = async (demo) => {
    await page.locator(demo).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(page.locator(`${demo} [data-scene]`)).toHaveAttribute("data-scene", "still", { timeout: 30000 });
  };
  await page.goto("/products");
  const hero = page.locator("main [data-scene]").first();
  await expect(hero).toHaveAttribute("data-scene", "still", { timeout: 30000 });
  await expect(hero.getByRole("button")).toHaveCount(0); // nothing to pause

  // The LED: the numbers, the knob, the slider, and a picture for each state of the LED.
  await still(LED);
  const led = page.locator(`${LED} [data-scene]`), current = page.getByTestId("led-current");
  const picture = () => led.locator("[role=img]").evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(await picture()).toContain("scene-led-on");
  await page.getByRole("slider", { name: "Voltage", exact: true }).fill("3.5");
  await expect(current).toHaveText("15 mA");
  const knob = page.getByRole("slider", { name: "Voltage knob" });
  await knob.focus();
  await page.keyboard.press("Home");
  await expect(current).toHaveText("0 mA");
  expect(await picture()).toContain("scene-led-off");
  await page.keyboard.press("End");
  await expect(knob).toHaveAttribute("aria-valuetext", /The LED is burnt out/);
  expect(await picture()).toContain("scene-led-burnt");

  // The blocks: the robot drives on the flat mat, and the code is there.
  await still(BLOCKS);
  const blocks = page.locator(BLOCKS);
  await expect(blocks.getByTestId("robot")).toBeVisible();
  await blocks.getByRole("tab", { name: "Python" }).click();
  await expect(blocks.getByRole("tabpanel")).toContainText("robot.forward(40)");
  await blocks.getByRole("button", { name: "Run" }).click();
  await expect(blocks.locator("p[role=status]")).toHaveText("Target reached. Well done!", { timeout: 60000 });

  // The sports preview: its picture, the four events to read, one sentence, and no button that does nothing.
  await still(SPORTS);
  const sports = page.locator(SPORTS), arena = sports.locator("[data-scene]");
  await expect(arena.getByRole("img", { name: /robot arena at night/ })).toBeVisible();
  await expect(arena.getByText(SORRY)).toBeVisible();
  await expect(sports.getByRole("button", { name: /Start|Play again|Getting the arena ready|Stop|Boost/ })).toHaveCount(0);
  await expect(sports.getByTestId("stick")).toHaveCount(0);
  await expect(arena.getByRole("status")).toHaveText("Push the ball into the orange goal.");
  await sports.getByRole("button", { name: "Sumo", exact: true }).click();
  await expect(sports.getByRole("button", { name: "Sumo", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(arena.getByRole("status")).toHaveText("Push the orange robot out of the ring.");
  // On a small phone, a tablet and a wide screen: both sentences lie on the picture, and nothing is cut. With the longest sentence.
  await sports.getByRole("button", { name: "War", exact: true }).click();
  await expect(arena.getByRole("status")).toHaveText("Hit the orange robot with your spinner until it stops.");
  for (const [width, height] of [[320, 568], [360, 640], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction((w) => window.innerWidth === w, width);
    await arena.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const cut = await arena.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll("p")].filter((p) => { const r = p.getBoundingClientRect(); return r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom || p.scrollWidth > p.clientWidth + 1; }).map((p) => p.textContent);
    });
    expect(cut, `${width} px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width} px`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
}

test("without WebGL the page shows its pictures, and the demos still work", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); };
  });
  await picturesAndWorkingDemos(page);
});

test("a browser that refuses quick WebGL without a graphics chip: pictures, and the demos still work", async ({ page }) => {
  test.slow();
  await noGraphicsChip(page, "refuses");
  await picturesAndWorkingDemos(page);
});

test("a browser that draws with the processor and says so in the renderer's name: pictures, and the demos still work", async ({ page }) => {
  test.slow();
  await noGraphicsChip(page, "llvmpipe (LLVM 15.0.7, 256 bits)");
  await picturesAndWorkingDemos(page);
  // The first scene asked, read the name and gave the WebGL back at once. The other three did not ask any more.
  expect(await webglGiven(page)).toEqual(["given back"]);
});

// The real thing: Chrome started as on a computer without a graphics chip, nothing pretended.
for (const { name, args, refuses } of CHROME_WITHOUT_CHIP) {
  test(`${name}: pictures at once, and the demos still work`, async ({ browserName, baseURL, colorScheme }) => {
    test.skip(browserName !== "chromium", "these are Chrome's own switches");
    test.slow();
    const browser = await chromium.launch({ channel: "chrome", args });
    try {
      const page = await browser.newPage({ baseURL, colorScheme });
      // First make sure that this Chrome really has no graphics chip, and answers as its name here says.
      await page.goto("/robots.txt");
      const [renderer, quick] = await page.evaluate(() => {
        const name = (gl) => (gl ? gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL) : "no WebGL");
        const ask = (options) => document.createElement("canvas").getContext("webgl2", options);
        return [name(ask()), name(ask({ failIfMajorPerformanceCaveat: true }))];
      });
      expect(renderer).toMatch(/SwiftShader|no WebGL/);
      if (refuses) expect(quick).toBe("no WebGL");
      else expect(quick).toMatch(/SwiftShader/);
      await watchWebgl(page);
      await picturesAndWorkingDemos(page);
      // No scene was drawn first and then found too slow: the page got no WebGL, or gave its only one back at once.
      expect(await webglGiven(page)).toEqual(refuses ? [] : ["given back"]);
      test.info().annotations.push({ type: "renderer", description: renderer });
    } finally {
      await browser.close();
    }
  });
}

// And the other side of the rule, with nothing pretended: a real graphics chip gets every scene.
test("with a graphics chip every scene starts", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "in tests Firefox and WebKit may draw too slowly, and the page then shows its pictures for that reason");
  test.slow();
  // What this computer has. Asked in another way than the page asks, so that a mistake in the rule cannot hide here.
  await page.goto("/robots.txt");
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    return gl ? gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL) : "no WebGL";
  });
  test.skip(/SwiftShader|llvmpipe|no WebGL/.test(renderer), `this test computer has no graphics chip: ${renderer}`);
  await page.goto("/products");
  await expect(page.locator("main [data-scene]").first()).toHaveAttribute("data-scene", "on", { timeout: 45000 });
  for (const demo of [LED, BLOCKS, SPORTS]) {
    await page.locator(demo).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await expect(page.locator(`${demo} [data-scene]`)).toHaveAttribute("data-scene", "on", { timeout: 45000 });
  }
  await expect(page.locator(SPORTS).getByRole("button", { name: "Start" })).toBeEnabled();
  test.info().annotations.push({ type: "renderer", description: renderer });
});
