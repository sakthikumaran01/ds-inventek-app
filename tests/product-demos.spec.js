import { test, expect } from "@playwright/test";

// The demos on /products (WebKit and Firefox draw only a few pictures a second in tests, so give them time): the LED knob, the blocks that drive a robot, and "Take the
// controls". The rules themselves are tested in lib/__tests__. A browser without 3D
// graphics shows pictures instead; the tests then check those.

const LED = "[aria-labelledby=led-demo-title]", BLOCKS = "[aria-labelledby=block-demo-title]", SPORTS = "[aria-labelledby=sports-preview-title]";

function collectErrors(page) {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

/** Scrolls to a demo and waits until it is there. Gives back "on" or, without 3D graphics, "still". */
async function open(page, demo) {
  await page.goto("/products");
  await page.locator(demo).evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  const scene = page.locator(`${demo} [data-scene]`);
  await expect(scene).toHaveAttribute("data-scene", /on|still/, { timeout: 45000 });
  return scene.getAttribute("data-scene");
}

test("LED: the knob turns with the mouse and with the keyboard", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, LED);
  const knob = page.getByRole("slider", { name: "Voltage knob" });
  await expect(knob).toHaveAttribute("aria-valuenow", "3");
  // The knob finds its place on the picture first.
  let last = "";
  await expect.poll(async () => { const now = JSON.stringify(await knob.boundingBox()), same = now === last; last = now; return same; }, { intervals: [600] }).toBe(true);
  const { x, y, width } = JSON.parse(last);
  const at = (deg) => [x + width / 2 + Math.sin((deg * Math.PI) / 180) * width * 0.4, y + width / 2 - Math.cos((deg * Math.PI) / 180) * width * 0.4];
  await page.mouse.move(...at(-45));
  await page.mouse.down();
  for (let deg = -45; deg <= -15; deg += 5) await page.mouse.move(...at(deg));
  await page.mouse.up();
  await expect(knob).toHaveAttribute("aria-valuenow", "4"); // 30 of 270 degrees are 1 of 9 volts
  await expect(page.getByTestId("led-current")).toHaveText("20 mA");
  await knob.focus();
  await page.keyboard.press("PageUp");
  await expect(knob).toHaveAttribute("aria-valuetext", /The LED is burnt out/);
  expect(errors).toEqual([]);
});

test("Block Code: change the blocks, read the code, reach the target", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, BLOCKS);
  const demo = page.locator(BLOCKS), status = demo.locator("p[role=status]"), list = demo.getByRole("listitem");
  await expect(status).toHaveText("Ready");
  await expect(list).toHaveText([/move forward.*40.*cm/, /turn right.*90/]);

  // Numbers, a new block, and one block less: the code follows.
  await demo.getByRole("button", { name: "More: move forward" }).click();
  await demo.getByRole("button", { name: "light on", exact: true }).click();
  await expect(list).toHaveCount(3);
  await demo.getByRole("tab", { name: "Blocks" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(demo.getByRole("tab", { name: "Python" })).toHaveAttribute("aria-selected", "true");
  await expect(demo.getByRole("tabpanel")).toContainText("robot.forward(50)");
  await page.keyboard.press("ArrowRight");
  await expect(demo.getByRole("tabpanel")).toContainText("moveForward(50);");
  await demo.getByRole("tab", { name: "Blocks" }).click();
  await demo.getByRole("button", { name: /^Remove: light on/ }).click();
  await expect(list).toHaveCount(2);

  // The first program drives a square and comes past the target.
  await demo.getByRole("button", { name: "First program" }).click();
  await demo.getByRole("button", { name: "Run" }).click();
  await expect(status).toHaveText("Moving");
  await expect(demo.locator("li[data-running]")).toHaveCount(1, { timeout: 30000 });
  await expect(status).toHaveText("Target reached. Well done!", { timeout: 60000 });
  expect(errors).toEqual([]);
});

test("Take the controls: every event starts, counts, and comes to an end with a sentence", async ({ page }) => {
  test.slow();
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 390, height: 800 });
  const state = await open(page, SPORTS);
  const demo = page.locator(SPORTS);
  await expect(demo.getByText("Preview", { exact: true })).toBeVisible();
  if (state === "still") {
    await expect(demo.getByRole("img", { name: /robot arena at night/ }).last()).toBeVisible();
    return;
  }
  const arena = demo.locator("[data-phase]");
  for (const [name, words] of [["Sumo", "Pushed out"], ["War", "Damage"]]) {
    await demo.getByRole("button", { name, exact: true }).click();
    await expect(demo.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(arena).toContainText(words);
    await demo.getByRole("button", { name: "Start" }).click();
    await expect(arena).toHaveAttribute("data-phase", "play", { timeout: 20000 });
    // Nobody drives: the rival wins, or the time runs out.
    await expect(demo.getByRole("button", { name: "Play again" })).toBeVisible({ timeout: 120000 });
    await expect(arena.getByRole("status")).toHaveText(/Out of the ring!|Your robot has stopped\.|Time is up/);
  }
  for (const [name, words] of [["Soccer", "Goals"], ["Race", "Gates"]]) {
    await demo.getByRole("button", { name, exact: true }).click();
    await expect(arena).toContainText(words);
    await demo.getByRole("button", { name: "Start" }).click();
    await expect(arena).toHaveAttribute("data-phase", "play", { timeout: 20000 });
    await demo.getByRole("button", { name: "Stop" }).click();
    await expect(arena).toHaveAttribute("data-phase", "ready");
  }
  expect(errors).toEqual([]);
});

test("Take the controls: the keys belong to the game only while it runs", async ({ page }) => {
  if (await open(page, SPORTS) === "still") return;
  const demo = page.locator(SPORTS), arena = demo.locator("[data-phase]"), pad = page.getByTestId("stick").locator("..");
  const scrolled = () => page.evaluate(() => Math.round(window.scrollY));
  await demo.getByRole("button", { name: "Race", exact: true }).click();
  await demo.getByRole("button", { name: "Start" }).click();
  await expect(arena).toHaveAttribute("data-phase", "play", { timeout: 20000 });
  await page.waitForTimeout(600); // the page brings the arena into view
  const before = await scrolled();
  // The drawn controller shows what is pressed.
  await page.keyboard.down("ArrowDown");
  await expect(pad).toHaveAttribute("style", /--y: 1/);
  await page.keyboard.down("Space");
  await expect(pad).toHaveAttribute("data-boost", "");
  await page.keyboard.up("Space");
  await page.keyboard.up("ArrowDown");
  await expect(pad).toHaveAttribute("style", /--y: 0/);
  expect(await scrolled()).toBe(before);
  // Escape gives the keys back: now they scroll the page again.
  await page.keyboard.press("Escape");
  await expect(arena).toHaveAttribute("data-phase", "ready");
  await expect(demo.getByRole("button", { name: "Start" })).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect.poll(scrolled).toBeGreaterThan(before + 50);
});

test("Take the controls: a finger or the mouse on the drawn stick, and the Boost button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  if (await open(page, SPORTS) === "still") return;
  const demo = page.locator(SPORTS), stick = page.getByTestId("stick"), pad = stick.locator("..");
  await demo.getByRole("button", { name: "Start" }).click();
  await expect(demo.locator("[data-phase]")).toHaveAttribute("data-phase", "play", { timeout: 20000 });
  await page.waitForTimeout(600);
  const base = await stick.locator("> span").boundingBox();
  await page.mouse.move(base.x + base.width / 2, base.y + base.height / 2);
  await page.mouse.down();
  await page.mouse.move(base.x + base.width, base.y + base.height / 2);
  await expect(pad).toHaveAttribute("style", /--x: 1/);
  // The page must not scroll under the thumb.
  expect(await stick.evaluate((el) => getComputedStyle(el).touchAction)).toBe("none");
  await page.mouse.up();
  await expect(pad).toHaveAttribute("style", /--x: 0/);
  const boost = demo.getByRole("button", { name: "Boost" });
  await boost.hover();
  await page.mouse.down();
  await expect(pad).toHaveAttribute("data-boost", "");
  await page.mouse.up();
  await expect(pad).not.toHaveAttribute("data-boost", "");
});

test("Take the controls: a real game controller drives, boosts and starts", async ({ page }) => {
  await page.addInitScript(() => {
    const pad = { connected: true, id: "Test controller", index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.testPad = pad;
    navigator.getGamepads = () => [window.testPadOn ? pad : null, null, null, null];
  });
  if (await open(page, SPORTS) === "still") return;
  const demo = page.locator(SPORTS), arena = demo.locator("[data-phase]"), pad = page.getByTestId("stick").locator("..");
  await expect(demo.getByText(/Game controller connected/)).toHaveCount(0);
  await page.evaluate(() => { window.testPadOn = true; window.dispatchEvent(new Event("gamepadconnected")); });
  await expect(demo.getByText(/Game controller connected/)).toBeVisible();
  // Its lower button also starts the game.
  await arena.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.testPad.buttons[0].pressed = true; });
  await expect(arena).toHaveAttribute("data-phase", /count|play/);
  await page.evaluate(() => { window.testPad.buttons[0].pressed = false; window.testPad.axes[0] = 1; });
  await expect(pad).toHaveAttribute("style", /--x: 1/);
  await page.evaluate(() => { window.testPad.buttons[0].pressed = true; });
  await expect(pad).toHaveAttribute("data-boost", "");
});

test("less motion: pictures and single steps instead of films, and nothing is missing", async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, BLOCKS);
  await expect(page.locator("main [data-scene]").first()).toHaveAttribute("data-scene", "still");
  const demo = page.locator(BLOCKS);
  await demo.getByRole("button", { name: "Run" }).click();
  await expect(demo.locator("p[role=status]")).toHaveText("Target reached. Well done!", { timeout: 60000 });
  expect(errors).toEqual([]);
});

test("without 3D graphics the page shows its pictures, and the blocks still work", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); };
  });
  const errors = collectErrors(page);
  expect(await open(page, BLOCKS)).toBe("still");
  const demo = page.locator(BLOCKS);
  await expect(demo.getByTestId("robot")).toBeVisible();
  await demo.getByRole("button", { name: "Run" }).click();
  await expect(demo.locator("p[role=status]")).toHaveText("Target reached. Well done!", { timeout: 60000 });
  await page.locator(SPORTS).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(`${SPORTS} [data-scene=still]`)).toBeVisible({ timeout: 30000 });
  await expect(page.locator(SPORTS).getByRole("button", { name: "Start" })).toHaveCount(0); // no button that does nothing
  await page.locator(LED).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await page.getByRole("slider", { name: "Voltage", exact: true }).fill("3.5");
  await expect(page.getByTestId("led-current")).toHaveText("15 mA");
  expect(errors).toEqual([]);
});
