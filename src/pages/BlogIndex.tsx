import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { CalculatorCta } from "@/components/CalculatorCta";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import {
  BLOG_CATEGORY_BLURBS,
  BLOG_CATEGORY_LABELS,
  getAllPosts,
  getCategories,
  getPostsByCategory,
} from "@/lib/blog";
import { CALCULATOR_LINKS, type CtaPlan } from "@/lib/blog-types";
import { setPageMeta } from "@/lib/seo";

/**
 * The index is a hub for every cluster, so both tools are primary here. This
 * is deliberately not ctaPlanForCategory() — that one is per-post.
 */
const HUB_CTA_PLAN: CtaPlan = {
  primary: [...CALCULATOR_LINKS],
  heading: "Work out your own numbers",
  blurb:
    "Every guide above points back to these two calculators. Both are free and run entirely in your browser — no signup, nothing stored.",
};

export default function BlogIndex() {
  const posts = getAllPosts();
  const categories = getCategories();

  useEffect(() => {
    setPageMeta({
      title: "Bonus & Overtime Tax Blog — 40 Guides for 2026",
      description:
        "Free, practical guides to bonus tax, overtime pay, FICA, W-2s, and 2026 federal brackets — written for US employees who want to know what their paycheck really costs.",
      path: "/blog",
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="hero-ledger border-b border-border/60 bg-muted/20">
          <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                <BookOpen className="size-3 text-primary" />
                {posts.length} guides · Tax year 2026
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Bonus &amp; Overtime Tax Guides
              </h1>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Everything we know about how bonuses, overtime, and paychecks are taxed — with the
                2026 numbers, no jargon, and a calculator for your own situation.
              </p>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
          {categories.map((category) => {
            const inCategory = getPostsByCategory(category);
            return (
              <section
                key={category}
                aria-labelledby={`cat-${category}`}
                className="mb-12 last:mb-0"
              >
                <div className="border-b border-border/60 pb-3">
                  <h2
                    id={`cat-${category}`}
                    className="text-xl font-semibold tracking-tight"
                  >
                    {BLOG_CATEGORY_LABELS[category]}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {BLOG_CATEGORY_BLURBS[category]}
                  </p>
                </div>

                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {inCategory.map((post) => (
                    <li key={post.slug}>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="group flex h-full flex-col gap-1.5 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/50"
                      >
                        <span className="flex items-start gap-2">
                          <span className="text-sm font-semibold leading-snug text-balance">
                            {post.title}
                          </span>
                          <ArrowRight className="mt-0.5 ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                        </span>
                        <span className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                          {post.description}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          <CalculatorCta plan={HUB_CTA_PLAN} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
