import { Link } from "react-router";
import { ArrowRight, Calculator, Clock3 } from "lucide-react";
import type { CalculatorLink, CtaPlan } from "@/lib/blog-types";

const ICONS: Record<CalculatorLink["to"], typeof Calculator> = {
  "/": Calculator,
  "/overtime-tax-calculator": Clock3,
};

/**
 * Links a post back to the tools. Which tools get promoted as the primary CTA
 * depends on the post's cluster — see ctaPlanForCategory() in blog-types.ts.
 * The "other" tool appears at most once, as a soft sentence in the block
 * variant; the header variant stays strictly primary.
 */
export function CalculatorCta({
  plan,
  variant = "block",
}: {
  plan: CtaPlan;
  variant?: "header" | "block";
}) {
  const { primary, softMention } = plan;

  if (variant === "header") {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border/70 bg-muted/30 px-4 py-3">
        <span className="text-xs font-medium text-muted-foreground">Run your numbers:</span>
        {primary.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {link.label}
            <ArrowRight className="size-3.5" />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="calculator-cta-heading"
      className="mt-12 rounded-xl border border-border bg-muted/30 p-6"
    >
      <h2 id="calculator-cta-heading" className="text-lg font-semibold tracking-tight">
        {plan.heading}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{plan.blurb}</p>

      <div
        className={
          primary.length > 1 ? "mt-5 grid gap-3 sm:grid-cols-2" : "mt-5 grid gap-3"
        }
      >
        {primary.map((link) => {
          const Icon = ICONS[link.to];
          return (
            <Link
              key={link.to}
              to={link.to}
              className="group flex flex-col gap-1 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/50"
            >
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Icon className="size-4 text-primary" />
                {link.label}
                <ArrowRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="text-xs leading-relaxed text-muted-foreground">{link.blurb}</span>
            </Link>
          );
        })}
      </div>

      {softMention && (
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          {softMention.lead}
          <Link
            to={softMention.tool.to}
            className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            {softMention.tool.label}
          </Link>
          {softMention.tail}
        </p>
      )}
    </section>
  );
}
