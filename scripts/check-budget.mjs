/**
 * Fails when a page grows past its size limit. Run after a build:
 *   npm run build && npm run budget
 * Sizes are what a visitor downloads (compressed). Raising a limit is fine,
 * but do it on purpose: phones pay for every extra KB of JavaScript.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

// About 155 KB of the JavaScript is Next.js 16 and React 19 themselves (Next.js 14: 105).
const LIMITS = { js: 185, css: 25, photo: 500 }; // KB
const root = path.join(import.meta.dirname, "..");
const next = path.join(root, ".next");
const kb = (bytes) => Math.round(bytes / 1024);
const gzip = (file) => zlib.gzipSync(fs.readFileSync(path.join(next, file))).length;
const problems = [];

// What the finished page asks for: this does not depend on the bundler.
const app = path.join(next, "server/app");
const pages = fs.readdirSync(app, { recursive: true }).filter((f) => f.endsWith(".html") && !path.basename(f).startsWith("_global"));
if (!pages.length) problems.push("No finished pages found in .next/server/app: run a build first");
for (const page of pages.sort()) {
  const html = fs.readFileSync(path.join(app, page), "utf8");
  const files = (tag) => [...new Set([...html.matchAll(tag)].map((m) => m[1]))];
  const size = (list) => kb(list.reduce((sum, f) => sum + gzip(path.join("static", decodeURI(f))), 0));
  // noModule files are for very old browsers only.
  const js = size(files(/<script src="\/_next\/static\/([^"?]+\.js)[^"]*"(?![^>]*noModule)/g));
  const css = size(files(/<link rel="stylesheet" href="\/_next\/static\/([^"?]+\.css)/g));
  const route = `/${page.replaceAll(path.sep, "/").replace(/(^index)?\.html$/, "")}`;
  console.log(`${route.padEnd(38)} JS ${String(js).padStart(4)} KB   CSS ${String(css).padStart(3)} KB`);
  if (js > LIMITS.js) problems.push(`${route}: ${js} KB of JavaScript (limit ${LIMITS.js})`);
  if (css > LIMITS.css) problems.push(`${route}: ${css} KB of CSS (limit ${LIMITS.css})`);
}

// The website's text belongs in the pages, not a second time in the scripts:
// browser code takes its facts from lib/browserFacts.js.
const chunks = path.join(next, "static/chunks");
for (const file of fs.readdirSync(chunks, { recursive: true }).filter((f) => f.endsWith(".js"))) {
  if (fs.readFileSync(path.join(chunks, file), "utf8").includes("operatingHours")) problems.push(`${file}: holds data/content.json. Which "use client" file imports it, perhaps through another file?`);
}

// Source photos: the site converts them, but very large ones are slow the first time.
const photos = path.join(root, "public/images/real");
for (const file of fs.readdirSync(photos)) {
  const size = kb(fs.statSync(path.join(photos, file)).size);
  if (size > LIMITS.photo) problems.push(`public/images/real/${file}: ${size} KB (limit ${LIMITS.photo})`);
}

if (problems.length) {
  console.error(`\nOver budget:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`\nWithin budget (JS ${LIMITS.js} KB, CSS ${LIMITS.css} KB per page, photos ${LIMITS.photo} KB each).`);
