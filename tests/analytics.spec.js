// Google Analytics, on a build made with an ID and with every request to Google
// answered here, so no visit is ever counted:
//   NEXT_PUBLIC_GA_ID=G-TEST npm run build && npx next start -p 3000
//   GA_TEST=1 BASE_URL=http://localhost:3000 npx playwright test analytics --project=chrome
// Build again without the ID afterwards. Without GA_TEST it is skipped.
import { test, expect } from "@playwright/test";

test.skip(!process.env.GA_TEST, "needs a build with an Analytics ID");

const PERSON = { name: "Secret Person", phone: "9876543210", email: "secret@example.com", text: "Secret message for the test, long enough" };

async function open(page, path, { googleLoads = true } = {}) {
  const tags = [];
  await page.route(/google|doubleclick/, (route) => {
    tags.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "text/javascript", body: googleLoads ? "window.google_tag_manager={}" : "" });
  });
  await page.route(/wa\.me/, (route) => route.fulfill({ status: 200, body: "" }));
  await page.route("**/api/**", (route) =>
    route.fulfill(route.request().url().includes("course-pdf")
      ? { status: 200, contentType: "application/pdf", body: "pdf" }
      : { status: 200, json: route.request().method() === "POST" ? { success: true, leadSent: true } : { unlocked: false } }));
  await page.goto(path);
  await page.waitForFunction(() => window.dataLayer?.length >= 2);
  return tags;
}
const events = (page) => page.evaluate(() => [...window.dataLayer].map((a) => [...a]).filter((a) => a[0] === "event" && !["LCP", "INP", "CLS", "page_view"].includes(a[1])).map((a) => [a[1], a[2]]));
const everything = (page) => page.evaluate(() => JSON.stringify([...window.dataLayer].map((a) => [...a])));
const noPerson = async (page) => {
  const sent = await everything(page);
  for (const secret of Object.values(PERSON)) expect(sent).not.toContain(secret);
};
const fill = async (scope, values) => { for (const [name, value] of Object.entries(values)) await scope.locator(`[name=${name}]`).fill(value); };

const menu = async (page, names) => {
  for (const name of names) {
    await page.locator("nav").first().getByRole("link", { name, exact: true }).click();
    await page.waitForURL(`**/${name.toLowerCase()}`);
  }
};
const pageViews = async (page) => JSON.parse(await everything(page)).filter((a) => a[1] === "page_view").map((a) => new URL(a[2].page_location).pathname);

test("one tag, set up once, also after menu clicks", async ({ page }) => {
  const tags = await open(page, "/");
  await page.mouse.wheel(0, 200);
  await page.waitForFunction(() => window.google_tag_manager);
  // Google adds the page view for a menu click itself when the address changes
  // ("Enhanced measurement"), so the site must change it once and send none.
  await page.evaluate(() => { window.changes = []; const push = history.pushState; history.pushState = function (...a) { window.changes.push(a[2]); return push.apply(this, a); }; });
  await menu(page, ["Courses", "Careers", "Contact"]);
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => window.changes)).toHaveLength(3);
  expect(new Set(tags.filter((url) => url.includes("gtag/js"))).size).toBe(1);
  expect(await page.evaluate(() => [...document.scripts].filter((s) => s.src.includes("gtag/js")).length)).toBe(1);
  const configs = JSON.parse(await everything(page)).filter((a) => a[0] === "config");
  expect(configs).toEqual([["config", expect.stringMatching(/^G-/), { allow_google_signals: false, allow_ad_personalization_signals: false }]]);
  expect(await pageViews(page)).toEqual([]);
});

// Google counts the page its script starts on by itself: here that is Contact.
test("pages left before Google's script arrives are counted too", async ({ page }) => {
  await open(page, "/", { googleLoads: false });
  await menu(page, ["Courses", "Contact"]);
  await expect.poll(() => pageViews(page)).toEqual(["/", "/courses"]);
  await page.waitForTimeout(500);
  expect(await pageViews(page)).toEqual(["/", "/courses"]);
});

test("Google's script runs at first use, at once for a link, or after six seconds", async ({ page }) => {
  const running = (p) => p.evaluate(() => Boolean(window.google_tag_manager));
  await open(page, "/contact");
  await page.waitForTimeout(2500);
  expect(await running(page)).toBe(false);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => running(page)).toBe(true);

  // A tap on WhatsApp takes the visitor to another app: no waiting then.
  const quick = await page.context().newPage();
  await open(quick, "/contact");
  await quick.waitForTimeout(500);
  expect(await quick.evaluate(() => {
    document.querySelector("nav a[href*='wa.me']").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    return [...document.scripts].some((s) => s.src.includes("gtag/js"));
  })).toBe(true);

  const quiet = await page.context().newPage();
  await open(quiet, "/contact");
  await expect.poll(() => running(quiet), { timeout: 15_000 }).toBe(true);
});

test("each form is counted once, without personal details", async ({ page }) => {
  const { name, phone, email, text } = PERSON;
  await page.emulateMedia({ reducedMotion: "reduce" }); // no gliding to the next step while the test clicks
  await open(page, "/contact");
  await fill(page.locator("main form"), { name, phone, email, message: text });
  await page.locator("[name=subject]").selectOption({ index: 1 });
  await page.locator("[name=consent]").check();
  await page.getByRole("button", { name: /send message/i }).click();
  await page.getByRole("status").filter({ hasText: "Message sent" }).waitFor();
  expect((await events(page)).map((e) => [e[0], e[1].form])).toEqual([["generate_lead", "contact"]]);
  await noPerson(page);

  await page.goto("/careers");
  await fill(page.locator("main form"), { name, phone, email, skills: text, coverLetter: text });
  await page.locator("[name=position]").selectOption({ index: 1 });
  await page.locator("[name=consent]").check();
  await page.getByRole("button", { name: /submit application/i }).click();
  await page.getByRole("status").filter({ hasText: "Application submitted" }).waitFor();
  expect((await events(page)).map((e) => e[0])).toEqual(["job_application"]);
  await noPerson(page);

  await page.goto("/courses/quad-bot");
  await page.getByRole("button", { name: /enrol now/i }).first().click();
  const dialog = page.getByRole("dialog");
  await fill(dialog, { parentName: name, studentName: name, school: name, email, phone, city: "Secret message" });
  await dialog.locator("[name=studentGrade]").selectOption({ index: 1 });
  await dialog.locator("[name=consent]").check();
  await dialog.getByRole("button", { name: /send enrolment/i }).click();
  await dialog.getByText("Registration Request Received").waitFor();
  await dialog.getByRole("button", { name: "Done" }).click();
  await fill(page.locator("#curriculum"), { name, phone, email });
  await page.locator("#curriculum [name=grade]").selectOption({ index: 1 });
  await page.locator("#curriculum [name=consent]").check();
  await page.getByRole("button", { name: /unlock curriculum/i }).click();
  await page.getByText("Full curriculum unlocked").waitFor();
  await page.locator("#curriculum a[download]").first().click();
  expect((await events(page)).map((e) => [e[0], e[1].form || e[1].file])).toEqual([
    ["generate_lead", "enroll"], ["generate_lead", "curriculum"], ["file_download", "champion-pathway-curriculum.pdf"]]);
  await noPerson(page);

  await page.goto("/services/robotics-lab-setup");
  await page.getByRole("button", { name: /quot|pricing/i }).first().click();
  await fill(page.getByRole("dialog"), { fullName: name, organisationName: name, email, phone, message: text });
  await page.getByRole("dialog").locator("[name=consent]").check();
  await page.getByRole("dialog").getByRole("button", { name: /submit quotation/i }).click();
  await page.getByText("Request Received!").waitFor();
  expect((await events(page)).map((e) => [e[0], e[1].form])).toEqual([["generate_lead", "quotation"]]);
  await noPerson(page);
});

test("WhatsApp and phone presses are counted once, and never hold typed text", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // no gliding to the footer while the test clicks
  await open(page, "/contact");
  await page.evaluate(() => document.addEventListener("click", (e) => e.target.closest("a[href^='tel:'], a[href*='wa.me']") && e.preventDefault()));
  await page.locator("header, nav").first().getByRole("link", { name: /whatsapp/i }).click();
  await page.locator("footer a[href^='tel:']").click();
  expect((await events(page)).map((e) => [e[0], e[1].location])).toEqual([["whatsapp_click", "header"], ["call_click", "footer"]]);

  await page.route("**/api/contact", (route) => route.abort());
  await fill(page.locator("main form"), { name: PERSON.name, email: PERSON.email, message: PERSON.text });
  await page.locator("[name=subject]").selectOption({ index: 1 });
  await page.locator("[name=consent]").check();
  await page.getByRole("button", { name: /send message/i }).click();
  await page.getByRole("button", { name: "Send on WhatsApp" }).click();
  const all = await events(page);
  expect(all.at(-1)).toEqual(["whatsapp_click", { location: "form_problem", page: "/contact" }]);
  expect(all).toHaveLength(3);
  await noPerson(page);
  // Google records the address of links by itself, so no link may hold it either.
  expect(await page.evaluate(() => [...document.links].map((a) => a.href).join(" "))).not.toMatch(/Secret/);
});

test("real speed is sent once, for the page that was loaded", async ({ page }) => {
  await open(page, "/courses?utm_source=test");
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(500);
  await page.locator("nav").first().getByRole("link", { name: "Contact", exact: true }).click();
  await page.waitForURL("**/contact");
  await page.evaluate(() => { // what a browser does when the visitor leaves
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
  });
  await page.waitForTimeout(300);
  const speed = JSON.parse(await everything(page)).filter((a) => ["LCP", "INP", "CLS"].includes(a[1]));
  for (const [, , params] of speed) expect(params.value).toEqual(expect.any(Number));
  // Newer Chrome versions measure a page opened from the menu too, under its own address.
  const sent = speed.map(([, name, { page: path }]) => `${name} ${path}`);
  // Firefox and Safari cannot measure how much a page jumps.
  const jumps = await page.evaluate(() => PerformanceObserver.supportedEntryTypes.includes("layout-shift"));
  expect(sent).toEqual(expect.arrayContaining(["LCP /courses", ...(jumps ? ["CLS /courses"] : [])]));
  expect(new Set(sent).size).toBe(sent.length);
  expect(sent.filter((x) => !/ \/(courses|contact)$/.test(x))).toEqual([]);
});
