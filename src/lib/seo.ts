/**
 * Per-page SEO metadata for the SPA. Call from each page component's
 * useEffect so title, description, canonical, and Open Graph tags match
 * the active route (search engines render JS, so this is crawlable).
 */

// Live production domain (Netlify). Keep in sync with public/sitemap.xml
// and public/robots.txt.
const SITE_URL = "https://bonus-tax-calculator.netlify.app";

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(
    `link[rel="${rel}"]`,
  );
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export interface PageMeta {
  title: string;
  description: string;
  path: string;
}

/** Set all per-page SEO tags in one call. */
export function setPageMeta({ title, description, path }: PageMeta) {
  document.title = title;
  upsertMeta("name", "description", description);
  upsertLink("canonical", `${SITE_URL}${path}`);

  upsertMeta("property", "og:title", title);
  upsertMeta("property", "og:description", description);
  upsertMeta("property", "og:url", `${SITE_URL}${path}`);
  upsertMeta("property", "og:type", "website");
  upsertMeta("property", "og:image", `${SITE_URL}/og-image.png`);
  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:image", `${SITE_URL}/twitter-image.png`);
}

export { SITE_URL };
