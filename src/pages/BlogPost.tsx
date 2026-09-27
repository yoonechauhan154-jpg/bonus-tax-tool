import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { CalculatorCta } from "@/components/CalculatorCta";
import { Markdown } from "@/components/Markdown";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import {
  BLOG_CATEGORY_LABELS,
  ctaPlanForCategory,
  getAllPosts,
  getPostBody,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/blog";
import { setPageMeta } from "@/lib/seo";
import NotFound from "@/pages/NotFound";

/** Body load result, tagged with the slug it belongs to. */
interface LoadedBody {
  slug: string;
  body: string | null;
  failed: boolean;
}

export default function BlogPost() {
  const { slug = "" } = useParams();
  const post = getPostBySlug(slug);

  const [loaded, setLoaded] = useState<LoadedBody | null>(null);

  useEffect(() => {
    if (!post) return;
    setPageMeta({
      title: `${post.title} | Bonus Tax Calculator`,
      description: post.description,
      path: `/blog/${post.slug}`,
    });
  }, [post]);

  useEffect(() => {
    if (!post) return;
    let active = true;
    getPostBody(post.file)
      .then((body) => {
        if (active) setLoaded({ slug: post.slug, body, failed: false });
      })
      .catch((err: unknown) => {
        console.error(`[blog] failed to load ${post.file}:`, err);
        if (active) setLoaded({ slug: post.slug, body: null, failed: true });
      });
    return () => {
      active = false;
    };
  }, [post]);

  if (!post) return <NotFound />;

  // A stale result from the previously viewed post is ignored rather than
  // reset, so navigating post -> post shows the skeleton for the new slug.
  const result = loaded?.slug === post.slug ? loaded : null;
  const related = getRelatedPosts(post.slug);
  const ctaPlan = ctaPlanForCategory(post.category);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <li>
                <Link to="/" className="underline-offset-4 hover:text-foreground hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link to="/blog" className="underline-offset-4 hover:text-foreground hover:underline">
                  Blog
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <span className="text-foreground/70">{BLOG_CATEGORY_LABELS[post.category]}</span>
              </li>
            </ol>
          </nav>

          <header className="mt-5">
            <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {post.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {post.description}
            </p>
          </header>

          <CalculatorCta plan={ctaPlan} variant="header" />

          <div className="mt-8">
            {result?.failed ? (
              <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                This article couldn’t be loaded. Please{" "}
                <Link to="/blog" className="text-primary underline underline-offset-4">
                  return to the blog index
                </Link>
                .
              </p>
            ) : result === null ? (
              <div className="space-y-3" aria-busy="true" aria-label="Loading article">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-4 animate-pulse rounded bg-muted"
                    style={{ width: `${90 - i * 6}%` }}
                  />
                ))}
              </div>
            ) : (
              <Markdown content={result.body ?? ""} />
            )}
          </div>

          <CalculatorCta plan={ctaPlan} />

          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="mt-12">
              <h2
                id="related-heading"
                className="border-b border-border/60 pb-3 text-lg font-semibold tracking-tight"
              >
                Keep reading
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      to={`/blog/${item.slug}`}
                      className="flex h-full flex-col gap-1 rounded-lg border border-border bg-card p-3 text-sm transition-colors hover:border-primary/50"
                    >
                      <span className="font-medium leading-snug">{item.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {BLOG_CATEGORY_LABELS[item.category]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-12">
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              <ArrowLeft className="size-4" />
              All {getAllPosts().length} guides
            </Link>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
