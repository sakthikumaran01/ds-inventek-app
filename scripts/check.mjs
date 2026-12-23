// `npm run check`: code check, unit tests, build, size limits, then the main layout and
// form tests in Chrome against that build. Stops at the first failure.
// It rebuilds .next, so stop a running `npm run dev` or `npm start` first.
import { spawn, spawnSync } from "node:child_process";

const PORT = process.env.CHECK_PORT || "3210";
const BASE_URL = `http://localhost:${PORT}`;

function run(title, command, env = {}) {
  console.log(`\n── ${title} ──`);
  const { status } = spawnSync(command, { stdio: "inherit", shell: true, env: { ...process.env, ...env } });
  if (status !== 0) throw new Error(`${title} failed`);
}

async function waitForSite() {
  for (let i = 0; i < 60; i++) {
    if (await fetch(BASE_URL).then((r) => r.ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("The site did not start");
}

let site;
try {
  run("Code check", "npm run lint");
  run("Unit tests", "npm test");
  run("Build", "npm run build");
  run("Page sizes", "npm run budget");

  // Started without a shell, so that stopping it stops the site itself.
  site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", PORT], { stdio: "ignore" });
  await waitForSite();
  run("Prepare photos", "npm run warm", { BASE_URL });
  run("Layout and form tests", "npx playwright test responsive forms seo --project=chrome --workers=2", { BASE_URL });
  console.log("\nAll checks passed.");
} catch (error) {
  console.error(`\n${error.message}.`);
  process.exitCode = 1;
} finally {
  site?.kill();
}
