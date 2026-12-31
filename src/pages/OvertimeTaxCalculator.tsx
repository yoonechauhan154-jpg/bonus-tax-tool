import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Calculator, Clock3 } from "lucide-react";
import { FaqSection, type Faq } from "@/components/FaqSection";
import { OvertimeCalculator } from "@/components/OvertimeCalculator";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { setPageMeta } from "@/lib/seo";

const FAQS: Faq[] = [
  {
    question: "Is overtime taxed differently than regular pay?",
    answer:
      "No. The IRS treats overtime as ordinary wages — there is no separate 'overtime tax rate.' Your employer withholds federal income tax, Social Security, Medicare, and state income tax exactly as on regular pay. It can feel like overtime is taxed more because the extra hours push a single paycheck higher, so more dollars fall into higher withholding brackets that period, but your annual tax rate is unchanged.",
  },
  {
    question: "Do states tax overtime pay?",
    answer:
      "States that levy income tax generally tax overtime the same as wages. A few states have special rules: California computes withholding as if the overtime premium (the 0.5× portion) were excluded, and some states have passed laws excluding overtime pay from state income tax. Use the toggle in the calculator to model premium-exclusion treatment.",
  },
  {
    question: "What is the FLSA overtime rule?",
    answer:
      "The Fair Labor Standards Act requires covered employees to be paid at least 1.5 times their regular hourly rate for every hour worked beyond 40 in a workweek. Some states — notably California — add daily overtime rules that also require 1.5× pay after 8 hours in a day and 2× after 12. The FLSA rate applies to the 'regular rate,' which can include nondiscretionary bonuses and shift differentials.",
  },
  {
    question: "Why does my overtime paycheck sometimes show no Social Security tax?",
    answer:
      "Social Security tax (6.2%) only applies until your year-to-date wages reach the annual wage base — $184,500 in 2026. If your earlier paychecks have already crossed that cap, the Social Security portion stops being withheld for the rest of the year, so late-year overtime checks can be noticeably larger. Medicare tax has no cap and always applies.",
  },
  {
    question: "Is it worth working overtime after taxes?",
    answer:
      "In almost every case, yes. Even in the worst case — 22% federal withholding plus 7.65% FICA plus a high state rate — you keep well over half of every overtime dollar. Overtime can never reduce your net pay; extra income is only taxed at higher rates on the portion that lands in higher brackets, and every dollar earned still adds to your take-home.",
  },
  {
    question: "How is overtime different from a bonus for tax purposes?",
    answer:
      "Both are usually withheld at the federal supplemental rate, but they arise differently: overtime is compensation for extra hours at a legally mandated 1.5× (or more) rate, while a bonus is a discretionary or promised payment. For withholding, many employers run overtime through regular payroll calculations and bonuses through the flat 22% percentage method — though the aggregate method can apply to either.",
  },
];

export default function OvertimeTaxCalculatorPage() {
  useEffect(() => {
    setPageMeta({
      title: "Overtime Tax Calculator 2026 - Take-Home Pay on Extra Hours",
      description:
        "See how much of your overtime pay you actually keep. The calculator applies the 1.5x FLSA rate, federal withholding, FICA, and your state's overtime tax rules instantly.",
      path: "/overtime-tax-calculator",
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="hero-ledger border-b border-border/60 bg-muted/20">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                <Clock3 className="size-3 text-primary" />
                FLSA 1.5× overtime rules · Tax year 2026
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
                Overtime Tax Calculator
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                See how much of your overtime pay you actually keep. Enter your hourly rate and
                overtime hours — we apply the 1.5× FLSA rate, federal withholding, FICA, and
                your state's overtime tax rules instantly.
              </p>
            </div>

            <div className="mt-8">
              <OvertimeCalculator />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="space-y-8 text-[15px] leading-relaxed text-muted-foreground">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                How overtime pay is calculated
              </h2>
              <p className="mt-3">
                Under the Fair Labor Standards Act (FLSA), non-exempt employees must earn at
                least 1.5 times their regular rate of pay for every hour worked beyond 40 in a
                single workweek. The math compounds quickly: at a $25 hourly rate, each overtime
                hour pays $37.50 before taxes. Some states go further — California requires
                daily overtime after 8 hours and double time after 12 hours in a day.
              </p>
              <p className="mt-3">
                The withholding on those dollars follows the same machinery as any paycheck:
                federal income tax (frequently at the 22% supplemental rate when overtime is
                paid separately), Social Security at 6.2% until the $184,500 wage base, Medicare
                at 1.45% with no cap, and your state's income tax. A few states treat the
                overtime premium differently for withholding purposes — the toggle in the
                calculator models that case.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                The "no tax on overtime" question
              </h2>
              <p className="mt-3">
                You may have seen claims about overtime being tax-free. At the federal level,
                there is currently no "no tax on overtime" rule — overtime wages are fully
                subject to federal income tax and FICA. What does exist: a handful of states
                have moved to exclude overtime pay from state income tax, and certain proposals
                would exempt the overtime premium federally. This calculator keeps you on the
                conservative, current-law side and flags state-level treatment where it
                applies.
              </p>
            </div>

            <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Getting a bonus instead?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Bonuses are supplemental wages with their own withholding rules — including the
                flat 22% federal rate and state-specific supplemental rates. Compare both IRS
                methods in our main calculator.
              </p>
              <Link
                to="/"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                You might also like: Bonus Tax Calculator
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl border-t border-border/60 px-4 py-12 sm:px-6">
          <FaqSection faqs={FAQS} />
        </section>

        <section className="mx-auto max-w-3xl border-t border-border/60 px-4 py-12 sm:px-6">
          <Link
            to="/"
            className="group flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card p-6 transition-colors hover:border-primary/40"
          >
            <div className="flex items-start gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Calculator className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  You might also like
                </p>
                <p className="mt-0.5 font-semibold text-foreground">Bonus Tax Calculator</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Flat 22% vs. aggregate method, all 50 states, FICA cap included.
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
