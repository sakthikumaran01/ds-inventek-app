import { test, expect } from "@playwright/test";

// The two pages /success-stories and /products, and the menu they made longer.
// Their words are checked in lib/__tests__/successStories.test.js.

function collectErrors(page) {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

test("both pages open from the menu, the footer and Home, without errors", async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const [name, path, h1] of [
    ["Products", "/products", "Learning tools we build ourselves"],
    ["Success Stories", "/success-stories", "From our classroom to the world arena"],
  ]) {
    await expect(page.locator("footer").getByRole("link", { name, exact: true })).toHaveAttribute("href", path);
    await page.locator("nav").first().getByRole("link", { name, exact: true }).click();
    await page.waitForURL(`**${path}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
    await expect(page.locator("nav").first().getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
  }
  await page.goto("/");
  // On Home the new section stands between "Who we teach" and the learning path.
  const order = await page.locator("main h2").allTextContents();
  const at = order.findIndex((t) => /success stories/i.test(t));
  expect(order[at - 1]).toMatch(/Who we teach/i);
  expect(order[at + 1]).toMatch(/From First Circuit/i);
  const section = page.locator("#success-stories");
  await expect(section.locator("img")).toHaveCount(3);
  for (const img of await section.locator("img").all()) await expect(img).toHaveAttribute("loading", "lazy");
  await expect(section.getByRole("link", { name: "See all success stories" })).toHaveAttribute("href", "/success-stories");
  expect(errors).toEqual([]);
});

test("the words are in the HTML without JavaScript, also the numbers of the LED demo", async ({ request }) => {
  const read = async (path) => (await (await request.get(path)).text());
  const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  const types = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

  const products = await read("/products");
  for (const words of ["(voltage − 2 V) ÷ resistor", "3 V 10 mA glows 4.5 mA glows 2.1 mA glows", "9 V 70 mA burns out 31.8 mA burns out 14.9 mA glows",
    "DS SimBoard is a circuit and Arduino simulator for students", "DS Block Code is a block coding tool for students", "The Robotic Sports Simulator will be a game-like simulator for students",
    "when start repeat 4 times move forward 40 cm turn right 90 °", "Soccer Push the ball into the orange goal.", "War Hit the orange robot with your spinner until it stops."]) {
    expect(text(products), words).toContain(words);
  }
  for (const id of ["simboard", "block-code", "robotic-sports"]) expect(products).toContain(`id="${id}"`);
  expect(text(products)).not.toMatch(/pilot|AICTE/i);
  // Two tools are open. The third is not, so search engines do not hear of it as a finished one.
  for (const url of ["https://simulator.dsinventek.com", "https://blockcode.dsinventek.com"]) expect(products).toContain(`href="${url}"`);
  const apps = types(products).filter((d) => d["@type"] === "WebApplication");
  expect(apps.map((d) => [d.name, d.url])).toEqual([["DS SimBoard", "https://simulator.dsinventek.com"], ["DS Block Code", "https://blockcode.dsinventek.com"]]);

  const stories = await read("/success-stories");
  for (const words of ["Learn", "Build", "Compete", "Represent India", "“Risen from the Ashes”", "I would vouch for it.", "one of the defining moments in his life."]) {
    expect(text(stories), words).toContain(words);
  }
  for (const html of [products, stories]) {
    const all = JSON.stringify(types(html));
    expect(all).toContain("BreadcrumbList");
    expect(all).not.toMatch(/Review|Rating|"offers"|"price"/);
  }
});

test("the LED demo works with the keyboard alone", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/products");
  const slider = page.getByRole("slider", { name: "Voltage", exact: true });
  const current = page.getByTestId("led-current");
  const status = page.locator("#simboard").getByRole("status");
  await expect(slider).toBeEnabled();
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(current).toHaveText("0 mA");
  await expect(status).toContainText("No light yet");
  await slider.fill("3.9");
  await page.keyboard.press("ArrowRight");
  await expect(current).toHaveText("20 mA");
  await expect(status).toContainText("close to its limit");
  await page.keyboard.press("ArrowRight");
  await expect(status).toContainText("burned out: 21 mA is too much");
  await expect(current).toHaveText("0 mA");
  await slider.fill("3");
  await expect(current).toHaveText("0 mA"); // a burnt LED stays burnt
  await page.getByRole("button", { name: "Put in a new LED" }).focus();
  await page.keyboard.press("Enter");
  await expect(current).toHaveText("10 mA");
  await expect(page.getByRole("button", { name: "Put in a new LED" })).toBeFocused();
  // The lesson: with the biggest resistor the LED survives the full voltage.
  await page.getByRole("radio", { name: /470/ }).check({ force: true });
  await slider.fill("9");
  await expect(current).toHaveText("14.9 mA");
  await expect(status).toContainText("the LED survives");
  expect(errors).toEqual([]);
});

test("the photos open larger: keyboard, swipe, Escape, and back to the same photo", async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/success-stories");
  const photo = page.getByRole("button", { name: /^See larger: Repairing between fights/ });
  await photo.scrollIntoViewIfNeeded();
  await photo.focus();
  const viewer = page.getByRole("dialog", { name: "Photos" });
  await expect(async () => {
    if (!(await viewer.isVisible())) await page.keyboard.press("Enter");
    await expect(viewer).toBeVisible({ timeout: 1000 });
  }).toPass();
  const status = viewer.getByRole("status");
  const strip = viewer.getByRole("list");
  const inMiddle = () => strip.evaluate((el) => Math.round(el.scrollLeft / el.clientWidth) + 1);
  await expect(status).toHaveText("Photo 3 of 8: Repairing between fights");
  expect(await inMiddle()).toBe(3);

  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(status).toContainText("Photo 5 of 8");
  await expect.poll(inMiddle).toBe(5);
  await page.keyboard.press("ArrowLeft");
  await expect(status).toContainText("Photo 4 of 8");
  await expect.poll(inMiddle).toBe(4);

  // A swipe is sideways scrolling: the counter follows it.
  await strip.evaluate((el) => el.scrollTo({ left: 7 * el.clientWidth, behavior: "instant" }));
  await expect(status).toContainText("Photo 8 of 8");
  await expect(viewer.getByRole("button", { name: "Next photo" })).toHaveAttribute("aria-disabled", "true");
  const box = await viewer.locator("li").last().locator("img").boundingBox();
  expect(box.width).toBeGreaterThan(300);
  expect(box.y + box.height).toBeLessThan(844);

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(photo).toBeFocused();
  expect(errors).toEqual([]);
});

test("in the journey a photo stays while the text moves on, but not with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const place = async () => {
    const steps = page.locator("#journey li");
    await expect(steps).toHaveCount(4);
    const top = (el) => el.evaluate((n) => n.getBoundingClientRect().top);
    await steps.nth(1).locator("h3").evaluate((n) => window.scrollBy({ top: n.getBoundingClientRect().top - 350, behavior: "instant" }));
    const before = [await top(steps.nth(1).locator("img")), await top(steps.nth(1).locator("h3"))];
    await page.evaluate(() => window.scrollBy({ top: 120, behavior: "instant" }));
    return [await top(steps.nth(1).locator("img")) - before[0], await top(steps.nth(1).locator("h3")) - before[1]].map(Math.round);
  };
  await page.goto("/success-stories");
  expect(await place()).toEqual([0, -120]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/success-stories");
  expect(await place()).toEqual([-120, -120]);
});

test("the full menu never wraps, touches or leaves its bar, from its narrowest width up", async ({ page }) => {
  await page.goto("/success-stories");
  await page.evaluate(() => document.fonts.ready);
  const problems = [];
  let narrowest;
  for (const width of [961, 1000, 1024, 1060, 1098, 1099, 1100, 1101, 1110, 1120, 1140, 1160, 1180, 1198, 1199, 1200, 1201, 1220, 1240, 1260, 1280, 1300, 1320, 1360, 1366, 1400, 1440, 1480, 1499, 1500]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForFunction((w) => window.innerWidth === w, width);
    const { full, shown, found } = await page.evaluate(() => {
      const bar = document.querySelector("[class*=navInner]");
      const list = bar.querySelector("ul");
      const box = (el) => el.getBoundingClientRect();
      const items = [...bar.querySelectorAll("a, button")].filter((el) => box(el).width);
      const wrong = [];
      items.forEach((el, i) => {
        const name = el.textContent.trim() || el.getAttribute("aria-label");
        if (box(el).height > 50) wrong.push(`${name} wraps`);
        if (box(el).right > box(bar).right || box(el).left < box(bar).left) wrong.push(`${name} leaves the bar`);
        if (items[i + 1] && box(items[i + 1]).left < box(el).right) wrong.push(`${name} touches the next item`);
      });
      // Clear air on both sides of the row of links.
      const links = [...list.querySelectorAll("a")];
      if (box(list).width) {
        if (box(links[0]).left - box(bar.querySelector("[class*=navLogo]")).right < 12) wrong.push("the links touch the logo");
        if (box(bar.querySelector("[class*=actions]")).left - box(links.at(-1)).right < 12) wrong.push("the links touch the buttons");
      }
      return { full: matchMedia("(min-width: 1100px)").matches, shown: box(list).width ? links.length : 0, found: wrong };
    });
    if (full) narrowest ??= width;
    if (shown !== (full ? 8 : 0)) found.push(`${shown} links in the bar`);
    problems.push(...found.map((f) => `${width}px: ${f}`));
  }
  expect(problems).toEqual([]);
  expect(narrowest).toBeLessThanOrEqual(1120);
});

test("the phone menu shows all its items at once on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/products");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await page.waitForTimeout(400);
  const links = menu.getByRole("link");
  await expect(links).toHaveText(["Home", "Services", "Courses", "Products", "Success Stories", "About", "Careers", "Contact", "Talk to us"]);
  for (const item of [...await links.all(), menu.getByRole("button", { name: /device setting/ })]) await expect(item).toBeInViewport({ ratio: 1 });
});
