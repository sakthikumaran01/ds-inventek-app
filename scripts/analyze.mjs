// `npm run analyze`: a build that also writes what each bundle contains to .next/analyze.
// A script instead of "ANALYZE=1 next build", which Windows does not understand.
import { spawnSync } from "node:child_process";

const { status } = spawnSync("npx next build", { stdio: "inherit", shell: true, env: { ...process.env, ANALYZE: "1" } });
process.exit(status ?? 1);
