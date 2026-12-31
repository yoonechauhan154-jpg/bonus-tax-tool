// Brand PNG/ICO assets are stored base64 in brand-assets.json (the repo
// push route is text-only) and decoded into dist/ at build time.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const assets = JSON.parse(readFileSync(join(here, "brand-assets.json"), "utf8"));
for (const [name, b64] of Object.entries(assets)) {
  writeFileSync(join(here, "..", "dist", name), Buffer.from(b64, "base64"));
}
console.log(`brand-assets — ${Object.keys(assets).length} files written to dist/`);
