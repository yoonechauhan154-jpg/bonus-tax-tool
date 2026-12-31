import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Clock3, Info } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  computeOvertime,
  FILING_STATUS_OPTIONS,
  fmtPct,
  fmtUSD,
  parseAmount,
  PAY_FREQUENCY_OPTIONS,
  STATE_OPTIONS,
} from "@/lib/tax";

export function OvertimeCalculator() {
  const [rate, setRate] = useState("25");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("8");
  const [filingStatus, setFilingStatus] = useState("single");
  const [stateCode, setStateCode] = useState("TX");
  const [payFrequency, setPayFrequency] = useState("biweekly");
  const [excludePremium, setExcludePremium] = useState(false);

  const result = useMemo(
    () =>
      computeOvertime({
        hourlyRate: parseAmount(rate),
        regularHoursPerWeek: parseAmount(regHours),
        overtimeHoursPerWeek: parseAmount(otHours),
        filingStatus: filingStatus as never,
        stateCode,
        payFrequency: payFrequency as never,
        excludePremium,
      }),
    [rate, regHours, otHours, filingStatus, stateCode, payFrequency, excludePremium],
  );

  const otRows: { label: string; value: number; note?: string }[] = [
    {
      label: "Federal income tax withholding",
      value: result.federalTax,
      note: "22% federal supplemental rate",
    },
    {
      label: "State income tax withholding",
      value: result.stateTax,
      note: result.state.overtimeExempt
        ? `${result.state.name} excludes overtime pay from state income tax — $0 withheld`
        : result.state.type === "none"
          ? `${result.state.name} has no state income tax — $0 withheld`
          : `${result.state.name} ${fmtPct(result.state.rate, 2)} rate`,
    },
    { label: "Social Security (6.2%)", value: result.socialSecurity },
    { label: "Medicare (1.45%)", value: result.medicare },
    ...(result.additionalMedicare > 0
      ? [
          {
            label: "Additional Medicare (0.9%)",
            value: result.additionalMedicare,
            note: "Applies above the $200,000 threshold",
          },
        ]
      : []),
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Inputs */}
      <Card className="card-premium h-fit min-w-0 border-border/70">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock3 className="size-4 text-primary" />
            Your work week
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ot-rate">Hourly pay rate</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <Input
                id="ot-rate"
                inputMode="decimal"
                className="pl-7"
                placeholder="25.00"
                value={rate}
                onChange={(e) => setRate(e.target.value.replace(/[^0-9.,]/g, ""))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ot-reg">Regular hrs / week</Label>
              <Input
                id="ot-reg"
                inputMode="numeric"
                placeholder="40"
                value={regHours}
                onChange={(e) => setRegHours(e.target.value.replace(/[^0-9.]/g, ""))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ot-ot">Overtime hrs / week</Label>
              <Input
                id="ot-ot"
                inputMode="numeric"
                placeholder="8"
                value={otHours}
                onChange={(e) => setOtHours(e.target.value.replace(/[^0-9.]/g, ""))}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ot-filing">Filing status</Label>
            <Select value={filingStatus} onValueChange={setFilingStatus}>
              <SelectTrigger id="ot-filing" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FILING_STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ot-state">Work state</Label>
            <Select value={stateCode} onValueChange={setStateCode}>
              <SelectTrigger id="ot-state" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ot-freq">Pay frequency</Label>
            <Select value={payFrequency} onValueChange={setPayFrequency}>
              <SelectTrigger id="ot-freq" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAY_FREQUENCY_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-start justify-between gap-3 rounded-lg border border-border/70 p-3">
            <div>
              <Label htmlFor="ot-premium" className="text-sm">
                Exclude OT premium from tax
              </Label>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Withhold tax on the 0.5× premium only (CA-style treatment)
              </p>
            </div>
            <Switch
              id="ot-premium"
              checked={excludePremium}
              onCheckedChange={setExcludePremium}
            />
          </div>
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
              Estimated net overtime pay
              <span className="mx-1.5 rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                per {payFrequency === "weekly" ? "week" : payFrequency === "biweekly" ? "2 weeks" : payFrequency === "semimonthly" ? "half-month" : "month"}
              </span>
            </p>
            <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
              {fmtUSD(result.netOvertime)}
            </p>
            <p className="mt-2 text-sm text-primary-foreground/80">
              From {fmtUSD(result.overtimeGross)} gross overtime ·{" "}
              {fmtPct(result.effectiveRate)} effective tax
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-primary-foreground/80">
              <span>
                Overtime rate: {fmtUSD(result.overtimeHourlyRate)}/hr
                {excludePremium ? " (premium excluded)" : " (1.5×)"}
              </span>
              <Link
                to="/"
                className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-primary-foreground"
              >
                You might also like: Bonus Tax Calculator
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-normal">Per paycheck</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="whitespace-normal">
                    <p className="font-medium">Regular pay</p>
                    <p className="text-xs text-muted-foreground">
                      {regHours || 0} hrs × {fmtUSD(parseAmount(rate) || 0)}/hr
                    </p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {fmtUSD(result.regularGross)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="whitespace-normal">
                    <p className="font-medium">Overtime pay</p>
                    <p className="text-xs text-muted-foreground">
                      {otHours || 0} hrs × {fmtUSD(result.overtimeHourlyRate)}/hr
                      {excludePremium ? " ×1.0 (premium excluded)" : " (1.5×)"}
                    </p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {fmtUSD(result.overtimeGross)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="whitespace-normal font-medium">Gross paycheck</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {fmtUSD(result.periodGross)}
                  </TableCell>
                </TableRow>
                {otRows.map((r) => (
                  <TableRow key={r.label}>
                    <TableCell className="whitespace-normal">
                      <p className="font-medium">Tax on overtime: {r.label.toLowerCase()}</p>
                      {r.note ? <p className="text-xs text-muted-foreground">{r.note}</p> : null}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">−{fmtUSD(r.value)}</TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell className="whitespace-normal font-semibold">
                    Total tax on overtime
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    −{fmtUSD(result.totalTax)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="whitespace-normal font-semibold text-primary">
                    Net overtime pay
                  </TableCell>
                  <TableCell className="text-right text-base font-semibold tabular-nums text-primary">
                    {fmtUSD(result.netOvertime)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="card-premium min-w-0 border-border/70">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">How overtime is taxed</CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            <p>
              Under the Fair Labor Standards Act (FLSA), covered employees earn at least 1.5×
              their regular rate for hours worked beyond 40 in a workweek. Overtime is ordinary
              wages — there is <strong className="text-foreground">no federal "no tax on overtime" rule</strong>.
              Your employer withholds federal income tax (often at the 22% supplemental rate),
              FICA, and state income tax exactly as it would on a bonus.
            </p>
            <p className="mt-3">
              Some states treat the premium portion differently — for example, California
              computes withholding as if the 0.5× premium were excluded. Toggle{" "}
              <em>"Exclude OT premium from tax"</em> above to model that treatment. A few
              states have passed laws excluding overtime pay from state income tax entirely —
              check your state's current rules. One more thing to know: overtime hours count
              toward the Social Security wage base ($184,500 in 2026), but once your
              year-to-date wages pass it, the 6.2% Social Security tax stops being withheld.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
