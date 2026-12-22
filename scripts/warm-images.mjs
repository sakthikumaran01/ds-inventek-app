#!/usr/bin/env node
/**
 * Converts every photo of a running site once: `npm run warm` after `npm start`.
 *
 * Needed only where Next.js itself serves the site (`next start`, for example
 * on your own computer). Next.js 14 has a fault there: when the first visitor
 * leaves while a photo is being converted, that photo never loads for anyone
 * until the server restarts. A converted photo is kept, so this avoids it.
 * Vercel converts photos with its own service and does not need this.
 */
const base = process.env.BASE_URL || "http://localhost:3000";
const FORMATS = ["image/avif,image/webp,*/*", "image/webp,*/*"];

const text = async (path) => (await fetch(base + path)).text();
const paths = [...(await text("/sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

const photos = new Set();
for (const path of paths) {
  for (const [url] of (await text(path)).matchAll(/\/_next\/image\?[^"\s\\]+/g)) photos.add(url.replaceAll("&amp;", "&"));
}

const jobs = [...photos].flatMap((url) => FORMATS.map((accept) => ({ url, accept })));
const failed = [];
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const { url, accept } = jobs[next++];
    try {
      const res = await fetch(base + url, { headers: { accept }, signal: AbortSignal.timeout(60_000) });
      await res.arrayBuffer();
      if (!res.ok) failed.push(`${res.status} ${url}`);
    } catch (error) {
      failed.push(`${error.name} ${url}`);
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));

console.log(`${photos.size} photos ready in ${FORMATS.length} formats, ${failed.length} failed.`);
if (failed.length) {
  console.error([...new Set(failed)].join("\n"));
  process.exit(1);
}
