#!/usr/bin/env node
/**
 * Tells Bing and other IndexNow search engines which pages changed. Prepared,
 * never run automatically. Nothing is sent without --send:
 *
 *   npm run indexnow                lists the addresses
 *   npm run indexnow -- --send      sends them (only after the new site is live)
 *
 * Needs INDEXNOW_KEY (8 to 128 letters, digits or dashes) both here and in the
 * hosting settings, where /indexnow-key.txt shows it as proof of ownership.
 */
const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dsinventek.com";
const key = process.env.INDEXNOW_KEY;

const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
console.log(urlList.join("\n"));

if (!process.argv.includes("--send")) console.log(`\n${urlList.length} addresses. Nothing was sent. Add --send to send them.`);
else if (!key) throw new Error("Set INDEXNOW_KEY first.");
else {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/indexnow-key.txt`, urlList }),
  });
  console.log(`IndexNow answered ${res.status}`);
}
