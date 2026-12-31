import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Info, Percent } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  computeBonus,
  FILING_STATUS_OPTIONS,
  fmtPct,
  fmtUSD,
  parseAmount,
  PAY_FREQUENCY_OPTIONS,
  STATE_OPTIONS,
  type TaxMethod,
  type WithholdingResult,
} from "@/lib/tax";

function AmountField({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          $
        </span>
        <Input
          id={id}
          inputMode="decimal"
          className="pl-7"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.,]/g, ""))}
        />
      </div>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function MethodResultCard({
  title,
  description,
  result,
  selected,
  onSelect,
}: {
  title: string;
  description: string;
  result: WithholdingResult;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-full min-w-0 rounded-xl border p-4 text-left transition-all ${
        selected
          ? "border-primary/50 bg-primary/5 ring-1 ring-primary/30"
          : "border-border/70 bg-card hover:border-primary/30"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{title}</span>
        {selected ? (
          <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
            Shown below
          </span>
        ) : null}
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
        {fmtUSD(result.netAmount)}
      </p>
      <p className="text-xs text-muted-foreground">
        {fmtPct(result.effectiveRate)} effective tax rate
      </p>
    </button>
  );
}

function BreakdownTable({
  result,
  bonus,
  stateNote,
}: {
  result: WithholdingResult;
  bonus: number;
  stateNote?: string;
}) {
  const rows: { label: string; value: number; note?: string }[] = [
    { label: "Federal income tax withholding", value: result.federalTax, note: result.federalRateNote },
    { label: "State income tax withholding", value: result.stateTax, note: stateNote },
    { label: "Social Security (6.2%)", value: result.socialSecurity },
    { label: "Medicare (1.45%)", value: result.medicare },
    ...(result.additionalMedicare > 0
      ? [{ label: "Additional Medicare (0.9%)", value: result.additionalMedicare, note: "Applies above the $200,000 threshold" }]
      : []),
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="whitespace-normal">Withholding</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.label}>
            <TableCell className="whitespace-normal">
              <p className="font-medium">{r.label}</p>
              {r.note ? <p className="text-xs text-muted-foreground">{r.note}</p> : null}
            </TableCell>
            <TableCell className="text-right tabular-nums">−{fmtUSD(r.value)}</TableCell>
          </TableRow>
        ))}
        <TableRow>
          <TableCell className="whitespace-normal font-semibold">Total withheld</TableCell>
          <TableCell className="text-right font-semibold tabular-nums">
            −{fmtUSD(result.totalTax)}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="whitespace-normal font-semibold text-primary">
            Your net bonus
          </TableCell>
          <TableCell className="text-right text-base font-semibold tabular-nums text-primary">
            {fmtUSD(result.netAmount)}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="whitespace-normal text-muted-foreground">
            Effective tax rate
          </TableCell>
          <TableCell className="text-right tabular-nums text-muted-foreground">
            {fmtPct(result.effectiveRate)}
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="whitespace-normal text-muted-foreground">Take-home share</TableCell>
          <TableCell className="text-right tabular-nums text-muted-foreground">
            {fmtUSD(result.netAmount)} of {fmtUSD(bonus)}
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export function BonusCalculator() {
  const [bonus, setBonus] = useState("5,000");
  const [salary, setSalary] = useState("75,000");
  const [filingStatus, setFilingStatus] = useState("single");
  const [stateCode, setStateCode] = useState("TX");
  const [payFrequency, setPayFrequency] = useState("biweekly");
  const [method, setMethod] = useState<TaxMethod>("percentage");

  const result = useMemo(
    () =>
      computeBonus({
        bonusAmount: parseAmount(bonus),
        annualSalary: parseAmount(salary),
        filingStatus: filingStatus as never,
        stateCode,
        payFrequency: payFrequency as never,
      }),
    [bonus, salary, filingStatus, stateCode, payFrequency],
  );

  const shown = method === "percentage" ? result.percentage : result.aggregate;
  const bonusPctOfSalary =
    parseAmount(salary) > 0 ? parseAmount(bonus) / parseAmount(salary) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Inputs */}
      <Card className="card-premium h-fit min-w-0 border-border/70">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Percent className="size-4 text-primary" />
            Your details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AmountField
            id="bonus"
            label="Bonus amount"
            value={bonus}
            onChange={setBonus}
            placeholder="5,000"
          />
          <AmountField
            id="salary"
            label="Annual salary (before this bonus)"
            value={salary}
            onChange={setSalary}
            placeholder="75,000"
            hint="Used for the aggregate method and FICA caps."
          />
          <SelectField
            id="filing"
            label="Filing status"
            value={filingStatus}
            onChange={setFilingStatus}
            options={FILING_STATUS_OPTIONS}
          />
          <SelectField
            id="state"
            label="Work state"
            value={stateCode}
            onChange={setStateCode}
            options={STATE_OPTIONS}
          />
          <SelectField
            id="frequency"
            label="Pay frequency"
            value={payFrequency}
            onChange={setPayFrequency}
            options={PAY_FREQUENCY_OPTIONS}
          />
          {result.state.note ? (
            <p className="flex gap-2 rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              <span>
                <strong className="font-medium text-foreground">{result.state.name}:</strong>{" "}
                {result.state.note}
              </span>
            </p>
          ) : null}
        </CardContent>
      </Card>

      {/* Results */}
      <div className="min-w-0 space-y-6">
        <Card className="card-premium min-w-0 overflow-hidden border-border/70">
          <div className="result-panel px-6 py-8 text-primary-foreground sm:px-8">
            <p className="text-sm font-medium text-primary-foreground/80">
              Estimated net bonus
              <span className="mx-1.5 rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                {method === "percentage" ? "Flat 22% method" : "Aggregate method"}
              </span>
            </p>
            <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
              {fmtUSD(shown.netAmount)}
            </p>
            <p className="mt-2 text-sm text-primary-foreground/80">
              From a {fmtUSD(parseAmount(bonus))} bonus ·{" "}
              {fmtPct(shown.effectiveRate)} total effective tax
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-primary-foreground/80">
              <span>
                Paid with your {PAY_FREQUENCY_OPTIONS.find((p) => p.value === payFrequency)?.label.toLowerCase().split(" (")[0]} paycheck
                {bonusPctOfSalary > 0
                  ? ` · ≈ ${fmtPct(bonusPctOfSalary)} of your annual salary`
                  : null}
              </span>
              <Link
                to="/overtime-tax-calculator"
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-primary-foreground"
              >
                You might also like: Overtime Tax Calculator
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
          <CardContent className="px-0 pb-0">
            <BreakdownTable
              result={shown}
              bonus={parseAmount(bonus)}
              stateNote={
                result.state.type === "none"
                  ? `${result.state.name} has no state income tax — $0 withheld`
                  : `${result.state.name} ${fmtPct(result.state.rate, 2)} rate`
              }
            />
          </CardContent>
        </Card>

        {/* Method comparison */}
        <Card className="card-premium min-w-0 border-border/70">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Flat vs. aggregate method comparison</CardTitle>
            <p className="text-sm text-muted-foreground">
              Employers may withhold either way — pick a card to see its full breakdown above.
            </p>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <MethodResultCard
              title="Percentage (flat) method"
              description="22% federal supplemental rate on the whole bonus"
              result={result.percentage}
              selected={method === "percentage"}
              onSelect={() => setMethod("percentage")}
            />
            <MethodResultCard
              title="Aggregate method"
              description="Bonus added to your salary, taxed at your marginal bracket"
              result={result.aggregate}
              selected={method === "aggregate"}
              onSelect={() => setMethod("aggregate")}
            />
          </CardContent>
          <CardContent className="pt-0">
            <p className="rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
              {result.netDifference >= 0 ? (
                <>
                  With these numbers, the <strong className="text-foreground">aggregate method</strong>{" "}
                  withholds {fmtUSD(result.netDifference)} less — about{" "}
                  {fmtPct(Math.abs(result.aggregate.effectiveRate - result.percentage.effectiveRate))}{" "}
                  lower effective rate. Either way, withholding is only a prepayment: any
                  difference settles on your Form W-2 reconciliation at filing time.
                </>
              ) : (
                <>
                  With these numbers, the <strong className="text-foreground">percentage method</strong>{" "}
                  withholds {fmtUSD(Math.abs(result.netDifference))} less — the flat 22% rate is
                  below your {fmtPct(result.aggregate.marginalRate)} marginal bracket. Any
                  over-withholding comes back as a refund when you file.
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
