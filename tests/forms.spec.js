import { test, expect } from "@playwright/test";

// Every answer of the form addresses is made up here, so nothing is ever sent.
const answer = (page, path, status, body) =>
  page.route(`**${path}`, (route) =>
    route.request().method() === "POST" ? route.fulfill({ status, json: body }) : route.continue());

const inDialog = (page) => page.evaluate(() => Boolean(document.activeElement?.closest("dialog")));

test("the enrolment window works by keyboard and keeps focus inside", async ({ page, browserName }) => {
  await page.goto("/courses/basic-electronics");
  const opener = page.getByRole("button", { name: /enrol now/i }).first();
  await opener.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Register Interest" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Register Interest" })).toBeFocused();

  // Safari only tabs to links and buttons when its own setting is on.
  if (browserName !== "webkit") {
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      // Leaving the window for the browser's own bar (body) is allowed; the page behind is not.
      expect(await page.evaluate(() => document.activeElement === document.body) || await inDialog(page)).toBe(true);
    }
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("the enrolment form accepts +91 numbers, explains a mistake and confirms", async ({ page }) => {
  await answer(page, "/api/enroll", 429, { error: "Too many requests. Please try again in a few minutes." });
  await page.goto("/courses/basic-electronics");
  await page.getByRole("button", { name: /enrol now/i }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(/parent \/ guardian name/i).fill("Test Parent");
  await dialog.getByLabel(/student name/i).fill("Test Student");
  await dialog.getByLabel(/student's grade/i).selectOption({ index: 1 });
  await dialog.getByLabel(/parent's email/i).fill("test@example.com");
  await dialog.getByLabel(/parent's mobile/i).fill("+91 98765 43210");
  await dialog.getByLabel(/city/i).fill("Puducherry");
  await dialog.getByLabel(/i am the student's parent/i).check();
  const send = dialog.getByRole("button", { name: /send enrolment request/i });
  await send.click();
  await expect(dialog.getByRole("alert")).toContainText("Too many requests");

  await page.unroute("**/api/enroll");
  await answer(page, "/api/enroll", 200, { success: true });
  const [request] = await Promise.all([page.waitForRequest("**/api/enroll"), send.click()]);
  expect(request.postDataJSON().phone).toBe("9876543210");
  await expect(page.getByRole("dialog").getByRole("heading")).toBeFocused();
  await expect(page.getByRole("dialog")).toContainText("Registration Request Received");
});

test("the window closes with the button, not by dragging, and gives focus back", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/courses/basic-electronics");
  const opener = page.getByRole("button", { name: /enrol now/i }).first();
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Register Interest" });
  const field = dialog.getByLabel(/student name/i);
  await field.fill("Test Student");
  const box = await field.boundingBox();
  await page.mouse.move(box.x + 60, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(20, box.y + 10, { steps: 5 });
  await page.mouse.up();
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();

  await opener.click();
  await expect(field).toHaveValue("Test Student"); // nothing typed is lost
  await page.mouse.click(20, 400);
  await expect(dialog).toBeHidden();
});

test("text typed before the page is ready is kept", async ({ page }) => {
  // Hold back every script until the visitor has typed.
  let release;
  const typed = new Promise((resolve) => { release = resolve; });
  await page.route("**/_next/static/**/*.js*", async (route) => { await typed; await route.continue(); });
  await page.goto("/contact?subject=talk", { waitUntil: "commit" });
  await page.getByLabel(/full name/i).fill("Early Visitor");
  release();
  await expect(page.getByLabel(/^subject/i)).toHaveValue("Talk to us"); // set by a script
  await expect(page.getByLabel(/full name/i)).toHaveValue("Early Visitor");
});

test("Contact brings the visitor to the confirmation, and it stays", async ({ page }) => {
  await answer(page, "/api/contact", 200, { success: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" }); // on a busy computer the test clicked while the page was still gliding
  await page.goto("/contact?subject=talk");
  await page.getByLabel(/full name/i).fill("Test Parent");
  await page.getByLabel(/email address/i).fill("test@example.com");
  await page.getByLabel(/^message/i).fill("Which stage suits Grade 5?");
  await page.getByLabel(/i agree/i).check();
  await page.getByRole("button", { name: /send message/i }).click();
  const done = page.getByRole("status").filter({ hasText: "Message sent successfully" });
  await expect(done).toBeFocused();
  await expect(done).toBeInViewport();
  await page.waitForTimeout(3500);
  await expect(done).toBeVisible();
});

test("the curriculum form moves on to what it unlocks", async ({ page }) => {
  await answer(page, "/api/course-access", 200, { success: true, leadSent: false });
  await page.goto("/courses/quad-bot");
  await page.locator("input[name=name]").fill("Test Parent");
  await page.locator("input[name=phone]").fill("098765 43210");
  await page.locator("input[name=email]").fill("test@example.com");
  await page.locator("select[name=grade]").selectOption({ index: 1 });
  await page.getByLabel(/i agree/i).check();
  await page.getByRole("button", { name: /unlock curriculum/i }).click();
  await expect(page.locator("#curriculum")).toBeFocused();
  await expect(page.locator("#curriculum").getByRole("alert")).toContainText("did not reach our team");
  await expect(page.getByRole("link", { name: /pdf/i }).first()).toBeVisible();
});

test("the first Tab stop jumps over the menu", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to links when its own setting is on");
  await page.goto("/about");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("testimonials can be stopped, and stay still with reduced motion", async ({ page }) => {
  await page.goto("/courses");
  const stop = page.getByRole("button", { name: "Stop moving automatically" });
  const start = page.getByRole("button", { name: "Move automatically" });
  const track = page.locator("ul:has(> li [class*=quoteText])");
  const place = () => track.evaluate((el) => Math.round(el.scrollLeft));
  // Away from the cards: they also wait while the mouse or the keyboard is on them.
  const leave = async () => {
    await page.mouse.move(2, 2);
    await page.evaluate(() => document.activeElement?.blur());
  };
  const moves = async () => {
    const before = await place();
    await page.waitForTimeout(5500);
    return (await place()) !== before;
  };

  await stop.scrollIntoViewIfNeeded();
  await leave();
  expect(await moves()).toBe(true);

  await stop.click();
  await expect(start).toBeVisible();
  await leave();
  await page.waitForTimeout(700); // let a move in progress finish
  expect(await moves()).toBe(false);

  await start.click();
  expect(await moves()).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const next = page.getByRole("button", { name: "Next testimonials" });
  await next.scrollIntoViewIfNeeded();
  await leave();
  await expect(stop).toHaveCount(0);
  expect(await moves()).toBe(false);
});

test("the content security policy blocks nothing the site needs", async ({ page }) => {
  test.skip(!process.env.BASE_URL, "next dev sends no policy: run against a production build");
  const blocked = [];
  page.on("console", (m) => /content.security.policy|refused to/i.test(m.text()) && blocked.push(m.text()));
  for (const path of ["/", "/courses", "/courses/basic-electronics", "/about", "/services/robotics-lab-setup", "/contact"]) {
    const res = await page.goto(path);
    expect(res.headers()["content-security-policy"], path).toContain("default-src 'self'");
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
    expect(res.headers()["x-powered-by"]).toBeUndefined();
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(500);
  }
  expect(blocked).toEqual([]);
});

test("when the internet drops, nothing typed is lost and there are two ways on", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // no gliding to the next field while the test clicks
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/careers");
  await page.getByLabel(/full name/i).fill("Test Person");
  await page.getByLabel(/phone number/i).fill("9876543210");
  await page.getByLabel(/email address/i).fill("test@example.com");
  await page.getByLabel(/position/i).selectOption({ index: 1 });
  await page.getByLabel(/key skill/i).fill("Soldering");
  await page.getByLabel(/cover letter/i).fill("I build robots.");
  await page.getByLabel(/i agree/i).check();
  await page.route("**/api/careers", (route) => route.abort("internetdisconnected"));
  await page.getByRole("button", { name: /submit application/i }).click();
  await expect(page.getByRole("alert").filter({ hasText: "internet connection" })).toBeInViewport();
  await expect(page.getByLabel(/cover letter/i)).toHaveValue("I build robots.");
  await expect(page.getByRole("button", { name: "Send on WhatsApp" })).toBeVisible();

  await page.unroute("**/api/careers");
  await answer(page, "/api/careers", 200, { success: true });
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeInViewport();
});

test("without JavaScript the forms say so and never put text in the address", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  for (const path of ["/contact", "/careers"]) {
    await page.goto(path);
    const form = page.locator("main form");
    await expect(form.locator("noscript p")).toBeVisible();
    await expect(form).toHaveAttribute("method", "post");
    await expect(form.locator("button[type=submit]")).toBeDisabled();
  }
  await page.close();
});

/** Lets the page's scripts through, with one piece of code replaced. */
// Gives back a function that ends the damage. The route itself stays, so no request
// that is still under way loses it.
const breakScript = async (page, from, to) => {
  let broken = true;
  await page.route("**/_next/static/**/*.js*", async (route) => {
    const response = await route.fetch();
    const headers = { ...response.headers(), "cache-control": "no-store" }; // or "Try again" gets it back
    const body = await response.text();
    await route.fulfill({ response, headers, body: broken ? body.replaceAll(from, to) : body });
  });
  return () => { broken = false; };
};

test("a form whose scripts never arrive points to WhatsApp", async ({ page }) => {
  await page.route("**/_next/static/**/*.js*", (route) => route.abort());
  await page.goto("/contact");
  const hint = page.locator("main form").getByText("This form is still loading");
  await expect(hint).toBeHidden();
  await expect(hint).toBeVisible({ timeout: 12_000 });
  await expect(hint.getByRole("link")).toHaveAttribute("href", /^https:\/\/wa\.me\/919894664933\?/);
});

for (const [what, from] of [["page", '"/api/contact"'], ["whole site", '"Toggle menu"']]) {
  test(`when the ${what} breaks, the visitor gets simple words and ways on`, async ({ page }) => {
    const mend = await breakScript(page, from, '(()=>{throw new Error("secret detail")})()');
    await page.goto("/contact");
    const problem = page.getByRole("alert").filter({ hasText: "did not load properly" });
    await expect(problem).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/secret|digest|undefined|application error/i);
    await expect(problem.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    await expect(problem.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/919894664933\?/);
    await page.screenshot({ path: test.info().outputPath("problem.png") });
    mend();
    await problem.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByLabel(/full name/i)).toBeEnabled();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Talk to DS Inventek");
    await page.unrouteAll({ behavior: "ignoreErrors" }); // everything is checked: drop what still loads
  });
}
