#!/usr/bin/env node
/**
 * Draws the link-preview picture (1200 × 630) of every page into public/og/.
 * Run it by hand after changing a title or photo: npm run og
 * It uses the Chrome installed on this computer, like the layout tests.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { createFill } from "../lib/fillProgramme.mjs";
import { LOGO } from "../lib/logo.mjs";

const root = path.join(import.meta.dirname, "..");
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const content = read("data/content.json");
const pages = createFill(content)(read("data/pages.json"));
const dataUrl = (file, type) => `data:image/${type};base64,${fs.readFileSync(path.join(root, "public", file)).toString("base64")}`;

const photos = {
  "/": "/images/real/kazan-2024-trophy.jpg",
  "/about": "/images/real/kazan-2024-celebration.jpg",
  "/services": "/images/real/mentor-teaching-at-blackboard.jpg",
  "/careers": "/images/real/ds-lab-workbench.jpg",
  "/courses/balance-bot": "/images/real/juniors-building-together.jpg",
  "/products": "/images/products/ds-simboard-first-light-circuit.webp",
  "/success-stories": "/images/real/students-with-tricolour-russia.jpg",
  "/courses/robotics-sports-training": content.roboticsSports.image,
  ...Object.fromEntries(content.courses.list.filter((c) => c.image).map((c) => [`/courses/${c.id}`, c.image])),
  ...Object.fromEntries(content.services.list.map((s) => [`/services/${s.id}`, s.image])),
};
const logo = `<svg viewBox="0 0 ${LOGO.width} ${LOGO.height}" fill-rule="evenodd"><path fill="#fff" d="${LOGO.inkPath}"/><path fill="${LOGO.orange}" d="${LOGO.orangePath}"/></svg>`;
// The part of a wide photo that stays, where the middle is not the best one.
const positions = { "/products": "36% 60%", "/success-stories": "38% 50%" };
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const out = path.join(root, "public", "og");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [url, { title }] of Object.entries(pages)) {
  const photo = photos[url] || "/images/real/juniors-building-small-robot.jpg";
  const heading = title.replace(/ \| DS Inventek.*$/, "");
  await page.setContent(`<style>
    * { margin: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; display: flex; background: #050A18; color: #EAF0FF; font-family: Avenir Next, Helvetica Neue, Arial, sans-serif; }
    .text { width: 660px; padding: 64px 56px; display: flex; flex-direction: column; }
    svg { height: 90px; align-self: flex-start; }
    h1 { margin: auto 0; font-size: 62px; line-height: 1.12; font-weight: 700; }
    p { font-size: 25px; color: #22D3EE; }
    .photo { flex: 1; background: url(${dataUrl(photo, photo.endsWith(".webp") ? "webp" : "jpeg")}) ${positions[url] || "center"} / cover; border-left: 6px solid #F26522; }
  </style>
  <div class="text">${logo}<h1>${escape(heading)}</h1>
  <p>From the World Champions · Games of the Future 2024</p></div><div class="photo"></div>`);
  await page.waitForTimeout(100);
  const name = url.slice(1).replaceAll("/", "-") || "home";
  await page.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 78 });
}
await browser.close();
console.log(`Drew ${Object.keys(pages).length} pictures in public/og`);
