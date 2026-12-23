import { test, expect } from "@playwright/test";

// What a search engine or AI assistant gets: the HTML from the server, with no
// JavaScript run. Theme and size play no part, so one browser is enough.

// The 20 questions parents ask, each with its one page and a fact the answer must hold.
const QUESTIONS = [
  ["/", "Which are good robotics classes for kids in Pondicherry?", "keeps the kit"],
  ["/", "Where can my child learn robotics in Pondicherry?", "in-person sessions at our premises"],
  ["/services/online-courses", "Which robotics classes in Chennai give a kit to keep?", "keeps all three"],
  ["/services/online-courses", "Are there live online robotics classes for kids in Bangalore?", "We do not have a centre in Bangalore"],
  ["/about", "Which robotics class in South India is taught by competition winners?", "Games of the Future 2024"],
  ["/courses/basic-electronics", "What is a good robotics course for a 9-year-old beginner?", "Stage 1 Explorer"],
  ["/courses", "What is a good robotics course for a 10th standard student?", "computer vision and AI"],
  ["/courses", "How much do robotics classes cost, and what should be included?", "explains the fee"],
  ["/courses", "What does a child learn in a robotics course?", "electronics, mechanics, coding"],
  ["/courses", "How many hours does it take to learn robotics from beginner to advanced?", "200 hours in total"],
  ["/courses/quad-bot", "Is robotics or coding better for my child?", "Robotics includes coding"],
  ["/courses/basic-electronics", "What age should a child start robotics?", "Grade 4 (4th standard)"],
  ["/services/online-courses", "Are online robotics classes good, or should I choose offline?", "Both can work"],
  ["/services/online-courses", "Does my child need a laptop for robotics classes?", "basic specifications"],
  ["/courses/advanced-robotics", "Which robotics course includes AI for school students?", "trains a simple AI model"],
  ["/courses/advanced-robotics", "Which course teaches school students to build a drone or a self-balancing robot?", "your child chooses one"],
  ["/courses/robotics-sports-training", "How can a school student take part in robotics competitions in India?", "after Stage 1"],
  ["/services/robotics-lab-setup", "Who can set up a robotics lab in a school in Tamil Nadu or Pondicherry?", "about 30 days"],
  ["/about", "Is DS Inventek good? Who runs it?", "Team DS Robotics"],
  ["/about", "What is the difference between DS Inventek and DS Robotics?", "competition team"],
];
const COURSE_PAGES = ["/courses", "/courses/basic-electronics", "/courses/quad-bot", "/courses/advanced-robotics"];

/** The page as sent, and its readable text. */
async function read(request, path) {
  const res = await request.get(path, { maxRedirects: 0 });
  const html = await res.text();
  const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "";
  const text = (s) => s.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, "").replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&nbsp;|\u00a0/g, " ").replace(/\s+/g, " ").trim();
  return { status: res.status(), html, main, text: text(main), textOf: text };
}
const structuredData = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

async function sitemapPaths(request) {
  const xml = await (await request.get("/sitemap.xml")).text();
  return [...xml.matchAll(/<loc>https:\/\/www\.dsinventek\.com(.*?)<\/loc>/g)].map((m) => m[1] || "/");
}

test("each of the 20 parent questions is answered on exactly one page", async ({ request }) => {
  const paths = await sitemapPaths(request);
  const texts = Object.fromEntries(await Promise.all(paths.map(async (p) => [p, (await read(request, p)).text])));
  expect(new Set(QUESTIONS.map(([, q]) => q)).size).toBe(20);
  for (const [home, question, fact] of QUESTIONS) {
    expect(paths.filter((p) => texts[p].includes(question)), question).toEqual([home]);
    // Only the text of the answer: from this question up to the next one.
    const after = texts[home].slice(texts[home].indexOf(question) + question.length, texts[home].indexOf(question) + 900);
    expect(after.split("?")[0], question).toContain(fact);
  }
});

test("every page in the sitemap can be indexed and is complete without JavaScript", async ({ request }) => {
  test.slow();
  const paths = await sitemapPaths(request);
  expect(paths.length).toBeGreaterThanOrEqual(22);
  const seen = { titles: new Set(), h1: new Set() };
  for (const path of paths) {
    const { status, html, main, textOf } = await read(request, path);
    const address = `https://www.dsinventek.com${path === "/" ? "" : path}`;
    expect(status, path).toBe(200);
    expect(html, path).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    expect(html, path).toContain(`<link rel="canonical" href="${address}"/>`);
    expect(html, path).toMatch(/<meta property="og:image" content="[^"]*\/og\/[a-z0-9-]+\.jpg"/);

    const headings = [...main.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => [Number(m[1]), textOf(m[2])]);
    expect(headings.filter(([level]) => level === 1), path).toHaveLength(1);
    headings.forEach(([level, name], i) => expect(level - (headings[i - 1]?.[0] ?? 0), `${path}: "${name}" skips a level`).toBeLessThanOrEqual(1));
    // Two lines of a heading are still two sentences for a reader without the styles.
    const h1 = main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, "");
    expect(h1, path).not.toMatch(/[a-z][.!?:][A-Z]/);
    seen.h1.add(headings[0][1]);
    seen.titles.add(html.match(/<title>(.*?)<\/title>/)[1]);

    const data = structuredData(html);
    expect(data.find((d) => d["@type"] === "Organization").alternateName).toBeUndefined();
    const trail = data.find((d) => d["@type"] === "BreadcrumbList");
    expect(Boolean(trail), path).toBe(path !== "/");
    if (trail) expect(trail.itemListElement.at(-1).item).toBe(address);
  }
  expect(seen.titles.size).toBe(paths.length);
  expect(seen.h1.size).toBe(paths.length);
});

test("course pages say the grades both ways, and the fee button opens WhatsApp", async ({ request }) => {
  for (const path of COURSE_PAGES) expect((await read(request, path)).text, path).toContain("Grades 4–12 (4th to 12th standard)");
  const { main } = await read(request, "/courses");
  expect(main).toMatch(/id="fees"[\s\S]*href="https:\/\/wa\.me\/\d+\?text=[^"]*fee[^"]*"[\s\S]*Ask for the fee on WhatsApp/);
});

test("every link inside the site leads to a page or a section that exists", async ({ request }) => {
  test.slow();
  const paths = await sitemapPaths(request);
  const pages = new Map();
  const get = async (p) => { if (!pages.has(p)) pages.set(p, await read(request, p)); return pages.get(p); };
  const broken = [];
  for (const path of paths) {
    const { html } = await get(path);
    for (const href of new Set([...html.matchAll(/<a [^>]*href="([/#][^"]*)"/g)].map((m) => m[1]))) {
      const [target, hash] = href.split("#");
      const page = await get(target.split("?")[0] || path);
      if (page.status !== 200 || (hash && !page.html.includes(`id="${hash}"`))) broken.push(`${path} -> ${href} (${page.status})`);
    }
  }
  expect(broken).toEqual([]);
});

test("old addresses go straight to a page that works", async ({ request }) => {
  for (const [from, to] of [["/courses/gyro-bot", "/courses/balance-bot"], ["/courses/competitor", "/courses/advanced-robotics"],
    ["/services/trainer-certification", "/services/edutech-curriculum"],
    ["/courses/drone-technology", "/courses/crazyflie-drone"], ["/courses/self-balancing-robot", "/courses/balance-bot"],
    ["/courses/ai-ml-robotics", "/courses/advanced-robotics"]]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect([res.status(), res.headers().location]).toEqual([308, to]);
    expect((await request.get(to, { maxRedirects: 0 })).status()).toBe(200);
  }
  // The last two were courses of the first version; no page of today is clearly the same.
  for (const path of ["/no-such-page", "/courses/no-such-course", "/services/no-such-service",
    "/courses/line-following-robot", "/courses/robotic-arm"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("robots.txt lets the search and AI search crawlers in", async ({ request }) => {
  const txt = await (await request.get("/robots.txt")).text();
  const groups = txt.split(/\n(?=User-Agent)/i);
  for (const bot of ["*", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"]) {
    const group = groups.find((g) => g.toLowerCase().startsWith(`user-agent: ${bot.toLowerCase()}\n`));
    expect(group, bot).toMatch(/Allow: \/\n?/);
    expect(group, bot).not.toMatch(/Disallow: \/\n/);
  }
  expect(txt).toContain("Sitemap: https://www.dsinventek.com/sitemap.xml");
});

test("a visitor without JavaScript sees the text", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const hidden = await page.evaluate(() => [...document.querySelectorAll("main h1, main h2, main h3, main p")]
    .filter((el) => { for (let n = el; n; n = n.parentElement) if (getComputedStyle(n).opacity === "0") return true; return false; })
    .map((el) => el.textContent.slice(0, 40)));
  expect(hidden).toEqual([]);
  await context.close();
});

test("the page for wrong addresses leads to Courses, Contact and Home", async ({ page }) => {
  expect((await page.goto("/no-such-page")).status()).toBe(404);
  for (const [name, href] of [["Back to homepage", "/"], ["Browse courses", "/courses"], ["Contact us", "/contact"]]) {
    await expect(page.locator("main").getByRole("link", { name })).toHaveAttribute("href", href);
  }
});

test("each stage leads to the next one and to a mentor, and events lead to the stages", async ({ request }) => {
  const hrefs = async (path) => [...(await read(request, path)).main.matchAll(/<a[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  for (const [path, next] of [
    ["/courses/basic-electronics", ["/courses/quad-bot"]],
    ["/courses/quad-bot", ["/courses/advanced-robotics"]],
    ["/courses/advanced-robotics", ["/courses#specialist-pathways"]],
    ["/courses/robotics-sports-training", ["/courses/basic-electronics", "/courses/quad-bot", "/courses/advanced-robotics"]],
  ]) {
    expect(await hrefs(path), path).toEqual(expect.arrayContaining([...next, "/contact?subject=talk"]));
  }
});

test("phone, email and WhatsApp links use the right number and address", async ({ request }) => {
  for (const path of await sitemapPaths(request)) {
    const links = [...(await read(request, path)).html.matchAll(/href="((?:tel:|mailto:|https:\/\/wa\.me)[^"]*)"/g)].map((m) => m[1]);
    expect(links.length, path).toBeGreaterThan(2);
    for (const link of links) expect(link, path).toMatch(/^(tel:\+919894664933|mailto:admin@dsinventek\.com|https:\/\/wa\.me\/919894664933)(\?|$)/);
  }
});

test("the site looks right when saved to a phone, without an install pop-up", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "DS Inventek", start_url: "/", display: "browser" });
  for (const { src } of manifest.icons) expect((await request.get(src)).headers()["content-type"], src).toBe("image/png");
});
