import { Link, useLocation } from "react-router";
import { BookOpen, Calculator, Clock3 } from "lucide-react";

const NAV_LINKS = [
  { to: "/", label: "Bonus", footer: "Bonus Tax Calculator", icon: Calculator },
  {
    to: "/overtime-tax-calculator",
    label: "Overtime",
    footer: "Overtime Tax Calculator",
    icon: Clock3,
  },
  { to: "/blog", label: "Blog", footer: "Blog — 40 tax guides", icon: BookOpen },
];

/** "/" only matches exactly; the other routes stay active on their children. */
function isActive(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function SiteHeader() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 sm:bg-background/85 sm:backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            %
          </span>
          <span className="truncate">BonusTaxCalculator</span>
          <span className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline">
            2026
          </span>
        </Link>
        <nav className="flex shrink-0 items-center gap-0.5 sm:gap-2" aria-label="Primary">
          {NAV_LINKS.map((l) => {
            const active = isActive(pathname, l.to);
            return (
              <Link
                key={l.to}
                to={l.to}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:px-2.5 sm:text-sm ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <l.icon className="hidden size-3.5 sm:block" />
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border/60 bg-muted/40">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <p className="text-sm font-semibold">Free tax tools for your paycheck</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Estimate federal withholding, FICA, and state taxes on supplemental wages for
              tax year 2026. All calculators run entirely in your browser — nothing is stored
              or sent to a server.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Calculators
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                  >
                    {l.footer}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Data sources
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <li>IRS Pub. 15-T — supplemental wage withholding rates</li>
              <li>IRS Rev. Proc. 2025-32 — 2026 tax brackets &amp; standard deduction</li>
              <li>SSA — 2026 OASDI wage base ($184,500)</li>
              <li>State DOR published withholding rates</li>
            </ul>
          </div>
        </div>
        <p className="mt-10 border-t border-border/60 pt-6 text-xs leading-relaxed text-muted-foreground">
          Estimates are for informational purposes only and are not tax, legal, or financial
          advice. Withholding on your actual paycheck may differ — consult a tax professional
          for guidance on your situation.
        </p>
      </div>
    </footer>
  );
}
