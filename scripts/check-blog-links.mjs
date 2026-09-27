// Ad-hoc check: every /blog/<slug> cross-link in the content pack must
// resolve to a real post slug. Run: node scripts/check-blog-links.mjs
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BLOG_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "content", "blog");

const files = readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md") && f !== "README.md");
const slugs = new Set();
const calcLinks = { "/": 0, "/overtime-tax-calculator": 0 };

for (const file of files) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(BLOG_DIR, file), "utf8"))[1];
  slugs.add(/^slug:\s*"?([^"\r\n]+)"?/m.exec(fm)[1]);
}

const broken = new Map();
let checked = 0;

for (const file of files) {
  const src = readFileSync(join(BLOG_DIR, file), "utf8");
  for (const match of src.matchAll(/\]\((\/[^)\s]*)\)/g)) {
    const href = match[1];
    checked++;
    if (href in calcLinks) {
      calcLinks[href]++;
      continue;
    }
    if (href === "/blog") continue;
    const slug = href.replace(/^\/blog\//, "");
    if (!slugs.has(slug)) {
      if (!broken.has(href)) broken.set(href, new Set());
      broken.get(href).add(file);
    }
  }
}

console.log(`posts: ${slugs.size} | internal links checked: ${checked}`);
console.log(
  `calculator links inside markdown: "/" in ${calcLinks["/"]} posts, ` +
    `"/overtime-tax-calculator" in ${calcLinks["/overtime-tax-calculator"]} posts`,
);
console.log(`broken /blog cross-links: ${broken.size}`);
for (const [href, sources] of broken) {
  console.log(`  ${href} <- ${[...sources].join(", ")}`);
}
process.exit(broken.size === 0 ? 0 : 1);
