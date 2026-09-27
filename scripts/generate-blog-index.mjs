/**
 * Generates src/content/blog-index.ts (post metadata for the listing page)
 * and public/sitemap.xml (all routes) from the markdown in content/blog/.
 *
 * Run automatically via the prebuild / predev npm hooks so the committed
 * index and sitemap can never drift from the content. Run it directly with
 * `npm run blog:index` after adding, removing, or renaming a post.
 */

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BLOG_DIR = join(ROOT, "content", "blog");
const INDEX_FILE = join(ROOT, "src", "content", "blog-index.ts");
const SITEMAP_FILE = join(ROOT, "public", "sitemap.xml");

// Keep in sync with SITE_URL in src/lib/seo.ts and public/robots.txt.
const SITE_URL = "https://bonus-tax-calculator.netlify.app";

/** The content pack is authored as four ordered 10-post clusters. */
const CATEGORY_BY_ORDER = [
  { max: 10, category: "bonus" },
  { max: 20, category: "state" },
  { max: 30, category: "overtime" },
  { max: 40, category: "fundamentals" },
];

/** Strips surrounding quotes and resolves the escapes used in the titles. */
function parseScalar(raw) {
  let value = raw.trim();
  if (value.startsWith('"') && value.endsWith('"') && value.length > 1) {
    value = value.slice(1, -1);
  }
  return value
    .replace(/\\"/g, '"')
    .replace(/\\u201C/g, "\u201C")
    .replace(/\\u201D/g, "\u201D")
    .replace(/\\u2019/g, "\u2019")
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, "\\");
}

/**
 * Minimal frontmatter reader. The posts only use flat `key: value` pairs,
 * so a full YAML dependency would be dead weight.
 */
function parseFrontmatter(source, file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) {
    throw new Error(`${file}: missing or unterminated YAML frontmatter`);
  }

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const sep = trimmed.indexOf(":");
    if (sep === -1) continue;
    data[trimmed.slice(0, sep).trim()] = parseScalar(trimmed.slice(sep + 1));
  }
  return { data, body: source.slice(match[0].length) };
}

function categoryForOrder(order, file) {
  const match = CATEGORY_BY_ORDER.find((c) => order <= c.max);
  if (!match) {
    throw new Error(`${file}: order ${order} is outside 1-${CATEGORY_BY_ORDER.at(-1).max}`);
  }
  return match.category;
}

function readPosts() {
  const files = readdirSync(BLOG_DIR)
    .filter((name) => name.endsWith(".md") && name !== "README.md")
    .sort();

  const posts = [];
  const seenSlugs = new Map();

  for (const file of files) {
    const { data, body } = parseFrontmatter(readFileSync(join(BLOG_DIR, file), "utf8"), file);

    for (const key of ["title", "description", "slug"]) {
      if (!data[key]) throw new Error(`${file}: frontmatter is missing "${key}"`);
    }
    if (data.published === "false") continue;

    const order = Number(data.order);
    if (!Number.isInteger(order)) {
      throw new Error(`${file}: frontmatter "order" must be an integer, got "${data.order}"`);
    }
    if (seenSlugs.has(data.slug)) {
      throw new Error(
        `${file}: duplicate slug "${data.slug}" (already used by ${seenSlugs.get(data.slug)})`,
      );
    }
    seenSlugs.set(data.slug, file);

    // The first heading repeats the title; drop it so the page can render
    // exactly one <h1>. Must stay in sync with stripFrontmatter() in
    // src/lib/blog.ts, which performs the same strip at runtime.
    const bodyWithoutTitle = body.replace(/^\s*#\s+.*(?:\r?\n+|$)/, "").trim();
    if (!bodyWithoutTitle) throw new Error(`${file}: body is empty after frontmatter`);

    posts.push({
      slug: data.slug,
      title: data.title,
      description: data.description,
      order,
      category: categoryForOrder(order, file),
      file,
    });
  }

  posts.sort((a, b) => a.order - b.order);
  return posts;
}

function renderIndex(posts) {
  const rows = posts
    .map(
      (p) =>
        `  {
    slug: ${JSON.stringify(p.slug)},
    title: ${JSON.stringify(p.title)},
    description: ${JSON.stringify(p.description)},
    order: ${p.order},
    category: ${JSON.stringify(p.category)},
    file: ${JSON.stringify(p.file)},
  },`,
    )
    .join("\n");

  return `// GENERATED FILE — do not edit by hand.
// Regenerate with \`npm run blog:index\` (also runs automatically on dev/build).

import type { BlogPostMeta } from "@/lib/blog-types";

export const blogPosts: BlogPostMeta[] = [
${rows}
];
`;
}

function renderSitemap(posts) {
  const url = (loc, changefreq, priority) =>
    `  <url>
    <loc>${SITE_URL}${loc}</loc>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

  const entries = [
    url("/", "weekly", "1.0"),
    url("/overtime-tax-calculator", "weekly", "0.8"),
    url("/blog", "weekly", "0.7"),
    ...posts.map((p) => url(`/blog/${p.slug}`, "monthly", "0.6")),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- GENERATED FILE — do not edit by hand. Run \`npm run blog:index\`
     after adding or removing a post. Keep the domain in sync with
     src/lib/seo.ts and public/robots.txt. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;
}

/** Avoids a needless write (and a new mtime) when output is already current. */
function writeIfChanged(file, contents) {
  try {
    if (readFileSync(file, "utf8") === contents) return false;
  } catch {
    // Missing file — fall through to write.
  }
  writeFileSync(file, contents, "utf8");
  return true;
}

mkdirSync(dirname(INDEX_FILE), { recursive: true });

const posts = readPosts();
const indexChanged = writeIfChanged(INDEX_FILE, renderIndex(posts));
const sitemapChanged = writeIfChanged(SITEMAP_FILE, renderSitemap(posts));

const counts = posts.reduce((acc, p) => ({ ...acc, [p.category]: (acc[p.category] ?? 0) + 1 }), {});
console.log(
  `blog:index — ${posts.length} posts (${Object.entries(counts)
    .map(([k, v]) => `${k}: ${v}`)
    .join(", ")}) | index ${indexChanged ? "updated" : "unchanged"} | sitemap ${
    sitemapChanged ? "updated" : "unchanged"
  }`,
);
