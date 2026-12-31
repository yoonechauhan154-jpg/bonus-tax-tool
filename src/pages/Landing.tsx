import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Calculator, Clock3, ShieldCheck, Zap } from "lucide-react";
import { BonusCalculator } from "@/components/BonusCalculator";
import { FaqSection, type Faq } from "@/components/FaqSection";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { setPageMeta } from "@/lib/seo";
import { TAX_CONFIG } from "@/lib/tax";

const FAQS: Faq[] = [
  {
    question: "Is a bonus taxed higher than salary?",
    answer:
      "No. Bonuses are supplemental wages, so your employer withholds federal income tax at a flat 22% rate (37% on amounts over $1 million) instead of running your regular W-4 withholding. If that flat rate is higher than your actual marginal tax bracket, you'll get the difference back as a refund when you file. FICA taxes of 7.65% and state income tax apply to bonuses exactly as they do to salary.",
  },
  {
    question: "Can I get bonus tax back?",
    answer:
      "Yes — if too much was withheld. Withholding is only a prepayment of your actual tax liability. When you file your return and reconcile your Form W-2, any excess above your real tax bill (factoring in deductions, credits, and your true marginal rate) comes back as a federal or state refund. This commonly happens when the 22% flat rate exceeds your actual bracket.",
  },
  {
    question: "Why did my employer use the aggregate method instead of 22%?",
    answer:
      "Employers may choose either IRS-approved method for supplemental wages. The aggregate method adds your bonus to your most recent regular paycheck and withholds based on the combined amount and your W-4. This often pushes part of the combined payment into a higher marginal bracket, so more tax is withheld upfront — but again, your true annual liability doesn't change, and any excess is refunded at filing.",
  },
  {
    question: "How much of my bonus will I actually take home?",
    answer:
      "In a no-income-tax state like Texas or Florida, a typical bonus is reduced by 22% federal withholding plus 7.65% FICA, leaving roughly 70% net. In states with income tax, subtract the state rate too — for example, California withholds an additional 10.23% on supplemental wages. Enter your details above for an exact estimate with your salary, filing status, and state.",
  },
  {
    question: "Do FICA taxes apply to my bonus?",
    answer:
      "Yes. Social Security tax of 6.2% applies to your bonus until your year-to-date wages reach the 2026 wage base cap of $184,500 — if you've already earned more than that this year, no further Social Security tax is withheld. Medicare tax of 1.45% applies to every dollar with no cap, plus an additional 0.9% Medicare surtax once your wages exceed $200,000 ($250,000 for married filing jointly).",
  },
  {
    question: "What's the difference between marginal and effective tax rate?",
    answer:
      "Your marginal rate is the percentage applied to your next dollar of income — it determines which bracket your bonus lands in under the aggregate method. Your effective rate is your total tax divided by total income. The number that matters for your bonus check is the effective rate shown above, because it blends the flat federal withholding, FICA, and state tax across the whole bonus.",
  },
];

const NO_TAX_STATES = TAX_CONFIG.states
  .filter((s) => s.type === "none")
  .map((s) => s.name);

export default function Landing() {
  useEffect(() => {
    setPageMeta({
      title: "Bonus Tax Calculator 2026: Tax on Your Bonus by State",
      description:
        "Free bonus tax calculator for 2026. See your net take-home after federal 22% supplemental withholding, FICA, and state income tax for all 50 states and DC. Compare flat vs. aggregate methods instantly.",
      path: "/",
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero + calculator */}
        <section className="hero-ledger border-b border-border/60 bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                <Zap className="size-3 text-primary" />
                Tax year 2026 · Updated for IRS Rev. Proc. 2025-32
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
                Salary Bonus Tax Calculator
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Calculate exactly how much of your bonus you'll take home after federal
                withholding, FICA, and state income tax — for all 50 states and DC. Compare
                the flat 22% percentage method against the aggregate method instantly.
              </p>
            </div>

            <div className="mt-8">
              <BonusCalculator />
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section className="border-b border-border/60">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 sm:grid-cols-3 sm:px-6">
            {[
              {
                icon: Calculator,
                title: "Both IRS withholding methods",
                body: "Flat 22% supplemental rate and aggregate-method marginal bracket math, side by side.",
              },
              {
                icon: ShieldCheck,
                title: "All 50 states + DC",
                body: "State-specific supplemental and flat rates, with $0 shown clearly for the nine no-income-tax states.",
              },
              {
                icon: Zap,
                title: "Instant, private, free",
                body: "Results update as you type. Everything runs in your browser — no sign-up, no data leaves your device.",
              },
            ].map((f) => (
              <div key={f.title} className="card-premium rounded-2xl border border-border/70 bg-card p-5 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none">
                <f.icon className="size-5 text-primary" />
                <h2 className="mt-3 text-sm font-semibold">{f.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Long-form SEO content */}
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="prose-neutral space-y-8 text-[15px] leading-relaxed text-muted-foreground">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                How your bonus is taxed in 2026
              </h2>
              <p className="mt-3">
                A year-end bonus, signing bonus, commission check, or performance payout is
                treated by the IRS as <strong className="text-foreground">supplemental wages</strong> —
                income paid on top of your regular salary rather than as part of it. That
                classification changes how your employer withholds taxes from the payment, but
                it does not change how much tax you ultimately owe. The bonus is reported in Box 1
                of your <strong className="text-foreground">Form W-2</strong> just like ordinary
                wages, and it is taxed at your normal income tax rates when you file your
                return. Withholding is simply your employer's best-guess prepayment on your
                behalf.
              </p>
              <p className="mt-3">
                The distinction matters because the two withholding approaches can produce very
                different paycheck numbers for the same bonus — even though they converge on the
                same annual tax bill. This calculator shows both so you can see the range before
                the money hits your account.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Percentage method vs. aggregate method
              </h2>
              <p className="mt-3">
                Under the IRS's <strong className="text-foreground">percentage method</strong> —
                sometimes called the flat method — your employer withholds a flat 22% federal
                income tax on the entire bonus. Only one rule overrides that rate: any portion
                of supplemental wages beyond $1 million in a year must be withheld at 37%. The
                percentage method is by far the most common approach because it is simple to run
                through payroll, and for most middle-income employees it closely approximates
                their actual marginal tax bracket.
              </p>
              <p className="mt-3">
                The <strong className="text-foreground">aggregate method</strong> works
                differently: your employer combines the bonus with your most recent regular
                paycheck and withholds as if the combined amount were one ordinary payment,
                using your W-4 elections and the standard withholding tables. Because the
                combined sum is larger than either payment alone, part of it can be pushed into
                a higher marginal bracket for that single paycheck — which means more tax comes
                out upfront. Employers who pay bonuses in the same check as salary are generally
                required to use this method rather than the flat rate.
              </p>
              <p className="mt-3">
                A clear bonus tax method comparison shows why the choice matters: at a $75,000
                salary in the 22% bracket, both methods land in nearly the same place. At
                $180,000, the aggregate method can push the bonus dollars into the 24% or 32%
                bracket, withholding noticeably more than the flat 22% would. Run your own
                numbers above — the comparison cards update both methods side by side.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                FICA: Social Security and Medicare on bonuses
              </h2>
              <p className="mt-3">
                Beyond federal income tax, every bonus dollar carries FICA taxes. Social
                Security takes 6.2% of wages until your year-to-date earnings reach the{" "}
                <strong className="text-foreground">FICA cap</strong> — the 2026 wage base is
                $184,500. If your salary has already crossed that threshold before the bonus is
                paid, the Social Security portion drops to zero on the bonus, which is why
                high earners sometimes see unusually large net bonus checks. Medicare tax of
                1.45% applies to all wages with no cap, and an additional Medicare surtax of
                0.9% kicks in once year-to-date wages exceed $200,000 for single filers
                ($250,000 married filing jointly). Combined, the standard employee FICA share
                is 7.65%.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                State income tax on bonuses
              </h2>
              <p className="mt-3">
                State treatment varies widely. Nine states levy no wage income tax at all —{" "}
                {NO_TAX_STATES.slice(0, 5).join(", ")}, and more — so the bonus avoids state
                withholding entirely. Others use a flat percentage of supplemental wages:
                California withholds 10.23% on bonuses, New York's top supplemental rate reaches
                about 11%, and Oregon uses a dedicated 8% supplemental rate. A handful of states,
                such as Connecticut, have no flat supplemental rate and require employers to use
                the aggregate method for bonus payments under their own rules. Select your state
                above and the calculator applies the correct rate automatically, showing $0
                where none applies.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Marginal vs. effective rate: which number matters?
              </h2>
              <p className="mt-3">
                People often worry that a bonus will be "taxed into the next bracket" and leave
                them worse off. That's a misunderstanding of how{" "}
                <strong className="text-foreground">marginal vs. effective rate</strong> works.
                Marginal rates apply only to the dollars that fall inside each bracket — moving
                into a higher bracket never reduces your after-tax income from the dollars
                below it. The effective rate is the blended percentage you actually pay across
                all income. For your bonus check, the number that matters is the effective
                withholding rate shown in the breakdown above; for your annual planning, what
                matters is whether the withholding matched your true liability — and any excess
                returns as a refund when you reconcile your Form W-2 in the spring.
              </p>
              <p className="mt-3">
                A practical takeaway: if the flat 22% method withholds more than your real
                marginal bracket, you've effectively given the IRS an interest-free loan until
                filing season. If it withholds less — common at lower incomes — you may owe a
                little extra at tax time. Either way, the calculator's comparison of both
                methods gives you the full picture before payday.
              </p>
            </div>

            <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Working overtime instead?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Overtime pay is taxed much like a bonus — and our separate tool handles the
                FLSA 1.5× rate math, state-level overtime premium rules, and per-paycheck
                breakdowns.
              </p>
              <Link
                to="/overtime-tax-calculator"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                You might also like: Overtime Tax Calculator
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl border-t border-border/60 px-4 py-12 sm:px-6">
          <FaqSection faqs={FAQS} />
        </section>

        {/* Cross-link CTA */}
        <section className="mx-auto max-w-3xl border-t border-border/60 px-4 py-12 sm:px-6">
          <Link
            to="/overtime-tax-calculator"
            className="group flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card p-6 transition-colors hover:border-primary/40"
          >
            <div className="flex items-start gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Clock3 className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  You might also like
                </p>
                <p className="mt-0.5 font-semibold text-foreground">Overtime Tax Calculator</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  See the net take-home on your 1.5× overtime hours, per paycheck, by state.
                </p>
              </div>
            </div>
            <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
