/**
 * Shared blog types. Kept in its own module so the generated
 * src/content/blog-index.ts can import them without a cycle back into
 * src/lib/blog.ts (which consumes that generated index).
 */

export type BlogCategory = "bonus" | "state" | "overtime" | "fundamentals";

export interface BlogPostMeta {
  /** URL segment, used as /blog/<slug>. */
  slug: string;
  title: string;
  description: string;
  /** Frontmatter `order` — the canonical listing order. */
  order: number;
  category: BlogCategory;
  /** Filename inside content/blog/, used to lazy-load the markdown body. */
  file: string;
}

export const BLOG_CATEGORY_LABELS: Record<BlogCategory, string> = {
  bonus: "Bonus Tax Guides",
  state: "State-by-State Bonus Tax",
  overtime: "Overtime Pay & Tax",
  fundamentals: "Payroll & Tax Fundamentals",
};

export const BLOG_CATEGORY_BLURBS: Record<BlogCategory, string> = {
  bonus: "How bonuses are withheld, why your check is smaller than expected, and what comes back at tax time.",
  state: "Per-state bonus withholding rules, local add-ons, and the no-income-tax states.",
  overtime: "FLSA rules, how overtime is calculated, and the tax treatment of your extra hours.",
  fundamentals: "The payroll and tax basics every paycheck depends on: FICA, W-2s, brackets, and withholding.",
};

/** The two tools every post links back to. */
export const CALCULATOR_LINKS = [
  {
    to: "/",
    label: "Bonus Tax Calculator",
    blurb: "Model your exact bonus take-home across all 50 states and DC.",
  },
  {
    to: "/overtime-tax-calculator",
    label: "Overtime Tax Calculator",
    blurb: "See what your 1.5x hours actually pay after tax.",
  },
] as const;

export type CalculatorLink = (typeof CALCULATOR_LINKS)[number];

const BONUS_TOOL: CalculatorLink = CALCULATOR_LINKS[0];
const OVERTIME_TOOL: CalculatorLink = CALCULATOR_LINKS[1];

export interface CtaPlan {
  /** Tools promoted as the post's primary CTAs. */
  primary: CalculatorLink[];
  /** Heading above the primary CTA cards. */
  heading: string;
  /** Supporting line under the heading. */
  blurb: string;
  /**
   * The other tool, mentioned once at the end of the article. `lead` and
   * `tail` sit either side of the link, so the tool name itself is the link.
   * Never a primary CTA.
   */
  softMention?: {
    tool: CalculatorLink;
    lead: string;
    tail: string;
  };
}

/**
 * Follows the pack's documented linking strategy (see content/blog/README.md):
 *
 * - Bonus + state posts -> the bonus calculator only. These posts never send
 *   readers to the overtime tool as a CTA.
 * - Overtime posts -> the overtime calculator only.
 * - Payroll/tax fundamentals posts -> both tools, since both audiences read
 *   them and they are genuinely general-topic pieces.
 *
 * In every single-tool case the other calculator still gets exactly one soft
 * mention, so the graph stays connected without competing with the primary CTA.
 */
export function ctaPlanForCategory(category: BlogCategory): CtaPlan {
  switch (category) {
    case "bonus":
    case "state":
      return {
        primary: [BONUS_TOOL],
        heading: "Work out your own bonus",
        blurb:
          "Enter your bonus, salary, and state to see the full federal, FICA, and state breakdown. Free, and it runs entirely in your browser — no signup, nothing stored.",
        softMention: {
          tool: OVERTIME_TOOL,
          lead: "Extra hours rather than a bonus? The ",
          tail: " applies the same 22% supplemental rules to your 1.5x hours.",
        },
      };
    case "overtime":
      return {
        primary: [OVERTIME_TOOL],
        heading: "Work out your own overtime pay",
        blurb:
          "Enter your hourly rate and overtime hours to see what you actually keep. Free, and it runs entirely in your browser — no signup, nothing stored.",
        softMention: {
          tool: BONUS_TOOL,
          lead: "Getting a bonus this year too? The ",
          tail: " runs these same figures for all 50 states and DC.",
        },
      };
    case "fundamentals":
      return {
        primary: [BONUS_TOOL, OVERTIME_TOOL],
        heading: "Work out your own numbers",
        blurb:
          "These basics apply to both kinds of extra pay. Both calculators are free and run entirely in your browser — no signup, nothing stored.",
      };
  }
}
