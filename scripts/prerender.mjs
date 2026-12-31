/**
 * Build-time prerender: writes real HTML for every route into dist/ so
 * crawlers (and first paint) get title/meta/canonical/schema/content
 * without executing the SPA bundle. React mounts over #root on load
 * (createRoot replaces children), so the app behaves exactly as before.
 *
 * Runs after `vite build` (see "build" in package.json). Reads the
 * markdown in content/blog/ directly — no extra dependency.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const BLOG_DIR = join(ROOT, "content", "blog");
const SITE_URL = "https://bonus-tax-calculator.netlify.app";
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function parseScalar(raw) {
  let v = raw.trim();
  if (v.startsWith('"') && v.endsWith('"') && v.length > 1) v = v.slice(1, -1);
  return v.replace(/\\"/g, '"').replace(/\\u2019/g, "’").replace(/\\'/g, "'");
}

function readPosts() {
  return readdirSync(BLOG_DIR)
    .filter((n) => n.endsWith(".md") && n !== "README.md")
    .sort()
    .map((file) => {
      const source = readFileSync(join(BLOG_DIR, file), "utf8");
      const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
      const data = {};
      for (const line of m[1].split(/\r?\n/)) {
        const i = line.indexOf(":");
        if (i > 0) data[line.slice(0, i).trim()] = parseScalar(line.slice(i + 1));
      }
      const body = source.slice(m[0].length).replace(/^\s*#\s+.*(?:\r?\n+|$)/, "").trim();
      return { ...data, order: Number(data.order), body, file };
    })
    .filter((p) => p.published !== "false")
    .sort((a, b) => a.order - b.order);
}

/** Inline markdown: code, links, bold, italic. Input is raw markdown text. */
function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => `<a href="${href}">${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[Number(i)])}</code>`);
  return s;
}

const plain = (md) =>
  md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`#>-]/g, "").replace(/\s+/g, " ").trim();

/** Block markdown used by the posts: headings, paragraphs, lists, tables, quotes, code fences, hr. */
function mdToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith("```")) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      out.push(`<pre><code>${esc(buf.join("\n"))}</code></pre>`);
      continue;
    }
    const h = /^(#{2,4})\s+(.*)$/.exec(line);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^---+$/.test(line.trim())) { out.push("<hr>"); i++; continue; }
    if (line.trim().startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const [head, , ...body] = rows;
      out.push(
        `<table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>` +
        `<tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`,
      );
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        let item = lines[i++].replace(/^\s*[-*]\s+/, "");
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) item += " " + lines[i++].trim();
        items.push(item);
      }
      out.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        let item = lines[i++].replace(/^\s*\d+\.\s+/, "");
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) item += " " + lines[i++].trim();
        items.push(item);
      }
      out.push(`<ol>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ol>`);
      continue;
    }
    if (line.trim().startsWith(">")) {
      const buf = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) buf.push(lines[i++].replace(/^\s*>\s?/, ""));
      out.push(`<blockquote>${mdToHtml(buf.join("\n"))}</blockquote>`);
      continue;
    }
    const buf = [line.trim()];
    i++;
    while (
      i < lines.length && lines[i].trim() &&
      !/^(#{2,4}\s|```|\s*[-*]\s|\s*\d+\.\s|>|\||---+$)/.test(lines[i])
    ) buf.push(lines[i++].trim());
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }
  return out.join("\n");
}

/** FAQ pairs from the visible "## FAQ" section (### question + paragraphs). */
function extractFaqs(body) {
  const start = body.search(/^## FAQ\s*$/m);
  if (start === -1) return [];
  const section = body.slice(start).split(/^## /m)[1] ?? "";
  const faqs = [];
  for (const chunk of section.split(/^### /m).slice(1)) {
    const [q, ...rest] = chunk.split(/\r?\n/);
    const answer = plain(rest.join(" ").split(/^---$/m)[0]);
    if (q.trim() && answer) faqs.push({ q: plain(q), a: answer });
  }
  return faqs;
}

function pageHtml(shell, { title, description, path, type = "website", schema = [], bodyHtml, noindex = false }) {
  const url = `${SITE_URL}${path}`;
  let html = shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta\s+property="og:type"\s+content=")[^"]*(")/, `$1${type}$2`);
  const head = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    ...(noindex ? [`<meta name="robots" content="noindex" />`] : []),
    ...schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`),
  ].join("\n    ");
  html = html.replace("</head>", `    ${head}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

function writePage(path, html) {
  const file = path === "/" ? join(DIST, "index.html") : join(DIST, path.slice(1), "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html, "utf8");
}

const shell = readFileSync(join(DIST, "index.html"), "utf8");
const posts = readPosts();
const nav = `<nav><a href="/">Bonus Tax Calculator</a> · <a href="/overtime-tax-calculator">Overtime Tax Calculator</a> · <a href="/blog">Blog</a></nav>`;

// --- Blog posts ---
for (const post of posts) {
  const path = `/blog/${post.slug}`;
  const faqs = extractFaqs(post.body);
  const schema = [
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: post.title, description: post.description,
      mainEntityOfPage: `${SITE_URL}${path}`, dateModified: TODAY,
      author: { "@type": "Organization", name: "Bonus Tax Calculator" },
      publisher: { "@type": "Organization", name: "Bonus Tax Calculator" },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_URL}${path}` },
      ],
    },
  ];
  if (faqs.length) {
    schema.push({
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question", name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  const bodyHtml =
    `${nav}<main><article><h1>${esc(post.title)}</h1>\n${mdToHtml(post.body)}\n` +
    `<p><strong>Run your own numbers:</strong> use the free <a href="/">Bonus Tax Calculator</a> ` +
    `or the <a href="/overtime-tax-calculator">Overtime Tax Calculator</a>.</p></article></main>`;
  writePage(path, pageHtml(shell, {
    title: post.title, description: post.description, path, type: "article", schema, bodyHtml,
  }));
}

// --- Calculator + blog index pages ---
const appSchema = (name, path, description) => ({
  "@context": "https://schema.org", "@type": "WebApplication",
  name, url: `${SITE_URL}${path}`, description,
  applicationCategory: "FinanceApplication", operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
});

writePage("/", pageHtml(shell, {
  title: "Bonus Tax Calculator 2026: Tax on Your Bonus by State",
  description: "Free bonus tax calculator for 2026. See your net take-home after federal 22% supplemental withholding, FICA, and state income tax for all 50 states and DC.",
  path: "/",
  schema: [appSchema("Bonus Tax Calculator", "/", "Calculate federal, FICA and state tax withheld from a bonus for all 50 states and DC.")],
  bodyHtml: `${nav}<main><h1>Bonus Tax Calculator 2026</h1>` +
    `<p>See exactly how much of your bonus you keep after federal 22% supplemental withholding, ` +
    `Social Security and Medicare (FICA), and state income tax — for all 50 states and DC. ` +
    `Compare the flat percentage method with the aggregate method instantly.</p>` +
    `<p>Read the guides: <a href="/blog/how-is-a-bonus-taxed">How is a bonus taxed?</a> · ` +
    `<a href="/blog/bonus-tax-rate-by-state">Bonus tax rate by state</a> · <a href="/blog">All articles</a></p></main>`,
}));

writePage("/overtime-tax-calculator", pageHtml(shell, {
  title: "Overtime Tax Calculator 2026 - Take-Home Pay on Extra Hours",
  description: "See how much of your overtime pay you actually keep. Applies the 1.5x FLSA rate, federal withholding, FICA, and your state's overtime tax rules instantly.",
  path: "/overtime-tax-calculator",
  schema: [appSchema("Overtime Tax Calculator", "/overtime-tax-calculator", "Calculate take-home pay on overtime hours after federal, FICA and state tax.")],
  bodyHtml: `${nav}<main><h1>Overtime Tax Calculator 2026</h1>` +
    `<p>See how much of your overtime pay you actually keep after federal withholding, FICA, and state tax. ` +
    `The calculator applies the 1.5x FLSA rate and your state's overtime rules.</p>` +
    `<p>Also try the <a href="/">Bonus Tax Calculator</a> or read ` +
    `<a href="/blog/no-tax-on-overtime-explained">No tax on overtime, explained</a>.</p></main>`,
}));

writePage("/blog", pageHtml(shell, {
  title: "Bonus & Overtime Tax Guides 2026 | Tax Blog",
  description: "Plain-English guides to bonus tax, supplemental withholding, state bonus rates, overtime pay rules and paycheck deductions — with 2026 numbers throughout.",
  path: "/blog",
  schema: [{
    "@context": "https://schema.org", "@type": "Blog", name: "Bonus Tax Calculator Blog",
    url: `${SITE_URL}/blog`,
    blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}/blog/${p.slug}` })),
  }],
  bodyHtml: `${nav}<main><h1>Bonus &amp; Overtime Tax Guides</h1><ul>` +
    posts.map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a> — ${esc(p.description)}</li>`).join("") +
    `</ul><p>Use the free <a href="/">Bonus Tax Calculator</a> to run your own numbers.</p></main>`,
}));

// --- 404 (real 404 status via Netlify; no SPA fallback swallowing it) ---
writeFileSync(join(DIST, "404.html"), pageHtml(shell, {
  title: "Page Not Found | Bonus Tax Calculator",
  description: "This page does not exist. Use the free Bonus Tax Calculator or browse the tax guides.",
  path: "/404", noindex: true,
  bodyHtml: `${nav}<main><h1>Page not found</h1><p>That page does not exist. ` +
    `Try the <a href="/">Bonus Tax Calculator</a> or the <a href="/blog">tax guides</a>.</p></main>`,
}), "utf8");

// --- Sitemap with lastmod ---
const entry = (loc, freq, pri) =>
  `  <url>\n    <loc>${SITE_URL}${loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>`;
writeFileSync(join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  [entry("/", "weekly", "1.0"), entry("/overtime-tax-calculator", "weekly", "0.8"), entry("/blog", "weekly", "0.7"),
   ...posts.map((p) => entry(`/blog/${p.slug}`, "monthly", "0.6"))].join("\n") +
  `\n</urlset>\n`, "utf8");

console.log(`prerender — ${posts.length} blog posts + 3 pages + 404 + sitemap (${posts.length + 3} routes) written to dist/`);
