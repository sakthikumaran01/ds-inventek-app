/**
 * Fails when a page grows past its size limit. Run after a build:
 *   npm run build && npm run budget
 * Sizes are what a visitor downloads (compressed). Raising a limit is fine,
 * but do it on purpose: phones pay for every extra KB of JavaScript.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const LIMITS = { js: 125, css: 25, photo: 500 }; // KB
const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const next = path.join(root, ".next");
const kb = (bytes) => Math.round(bytes / 1024);
const gzip = (file) => zlib.gzipSync(fs.readFileSync(path.join(next, file))).length;
const problems = [];

const { pages } = JSON.parse(fs.readFileSync(path.join(next, "app-build-manifest.json"), "utf8"));
const layout = pages["/layout"];
for (const [route, files] of Object.entries(pages).filter(([r]) => r.endsWith("/page"))) {
  const all = [...new Set([...layout, ...files])];
  const size = (ext) => kb(all.filter((f) => f.endsWith(ext)).reduce((sum, f) => sum + gzip(f), 0));
  const js = size(".js"), css = size(".css");
  console.log(`${(route.replace(/\/page$/, "") || "/").padEnd(38)} JS ${String(js).padStart(4)} KB   CSS ${String(css).padStart(3)} KB`);
  if (js > LIMITS.js) problems.push(`${route}: ${js} KB of JavaScript (limit ${LIMITS.js})`);
  if (css > LIMITS.css) problems.push(`${route}: ${css} KB of CSS (limit ${LIMITS.css})`);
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
