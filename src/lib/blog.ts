/**
 * Blog content access. Metadata comes from the generated index (cheap, one
 * small module) while the markdown bodies are code-split per post, so opening
 * /blog does not download 40 articles and each post loads only its own text.
 */

import { blogPosts } from "@/content/blog-index";
import type { BlogCategory, BlogPostMeta } from "@/lib/blog-types";

export {
  BLOG_CATEGORY_BLURBS,
  BLOG_CATEGORY_LABELS,
  CALCULATOR_LINKS,
  ctaPlanForCategory,
} from "@/lib/blog-types";
export type { BlogCategory, BlogPostMeta, CalculatorLink, CtaPlan } from "@/lib/blog-types";

/** Public route for a post. Kept in one place so links and canonicals match. */
export function postPath(slug: string): string {
  return `/blog/${slug}`;
}

/**
 * Every markdown file, keyed by its glob path. Non-eager, so Vite emits one
 * chunk per post and loads it only when the post is opened. README.md is
 * excluded so the content pack's own notes never ship as a chunk.
 */
const bodyLoaders = import.meta.glob<string>(
  ["../../content/blog/*.md", "!../../content/blog/README.md"],
  {
    query: "?raw",
    import: "default",
  },
);

/** All posts, in canonical `order` sequence. */
export function getAllPosts(): BlogPostMeta[] {
  return blogPosts;
}

export function getPostBySlug(slug: string): BlogPostMeta | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getPostsByCategory(category: BlogCategory): BlogPostMeta[] {
  return blogPosts.filter((post) => post.category === category);
}

/** Categories present in the pack, in the order they should be listed. */
export function getCategories(): BlogCategory[] {
  const seen = new Set(blogPosts.map((post) => post.category));
  return (["bonus", "state", "overtime", "fundamentals"] as const).filter((c) => seen.has(c));
}

/**
 * Strips the YAML frontmatter and the leading `# Title` line, which the page
 * chrome already renders as the <h1> and <title>. Without this the markdown
 * would emit a second <h1> and surface the raw frontmatter as content.
 */
function stripFrontmatter(raw: string): string {
  const withoutFrontmatter = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  // Allow blank lines between the closing --- and the repeated title.
  return withoutFrontmatter.replace(/^\s*#\s+.*(?:\r?\n+|$)/, "").trim();
}

/**
 * The markdown body for a post, ready to render.
 * The generator validates that this strip leaves a non-empty body.
 */
export async function getPostBody(file: string): Promise<string> {
  const key = `../../content/blog/${file}`;
  const load = bodyLoaders[key];
  if (!load) {
    throw new Error(`Blog body not found for "${file}" — run \`npm run blog:index\`.`);
  }
  return stripFrontmatter(await load());
}

/**
 * Neighbours for the "related posts" block: prefer same-cluster siblings, then
 * top up with the nearest posts in the overall sequence.
 */
export function getRelatedPosts(slug: string, limit = 3): BlogPostMeta[] {
  const current = getPostBySlug(slug);
  if (!current) return [];

  const sameCluster = blogPosts.filter(
    (post) => post.category === current.category && post.slug !== slug,
  );
  const others = blogPosts.filter(
    (post) => post.category !== current.category && post.slug !== slug,
  );

  const byProximity = (a: BlogPostMeta, b: BlogPostMeta) =>
    Math.abs(a.order - current.order) - Math.abs(b.order - current.order);

  return [...sameCluster.sort(byProximity), ...others.sort(byProximity)].slice(0, limit);
}
