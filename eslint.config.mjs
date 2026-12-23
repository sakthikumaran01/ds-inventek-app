// `npm run lint`. The rules Next.js recommends, including its speed rules.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  { files: ["**/__tests__/**"], rules: { "@next/next/no-img-element": "off" } },
  globalIgnores([".next/**", "test-results/**", "playwright-report/**", "public/**", "copy_assets.js", "sync_code.js"]),
]);
