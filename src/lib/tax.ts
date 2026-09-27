import taxData from "@/data/tax-data-2026.json";

export type FilingStatus =
  | "single"
  | "marriedJoint"
  | "marriedSeparate"
  | "headOfHousehold";

export type PayFrequency = "weekly" | "biweekly" | "semimonthly" | "monthly";

export type TaxMethod = "percentage" | "aggregate";

export interface Bracket {
  rate: number;
  upTo: number | null;
}

export interface StateTaxConfig {
  code: string;
  name: string;
  type: "none" | "flat" | "supplemental" | "aggregate";
  rate: number;
  note?: string;
  /** State excludes overtime pay from income tax (e.g. Arkansas). */
  overtimeExempt?: boolean;
}

interface TaxYearConfig {
  taxYear: number;
  updatedAt: string;
  source: string;
  federal: {
    supplementalFlatRate: number;
    supplementalRateOver1M: number;
    brackets: Record<FilingStatus, Bracket[]>;
    standardDeduction: Record<FilingStatus, number>;
  };
  fica: {
    socialSecurityRate: number;
    socialSecurityWageBase: number;
    medicareRate: number;
    additionalMedicareRate: number;
    additionalMedicareThreshold: Record<FilingStatus, number>;
  };
  states: StateTaxConfig[];
  payPeriodsPerYear: Record<PayFrequency, number>;
}

export const TAX_CONFIG = taxData as unknown as TaxYearConfig;

/* ---------- Options ---------- */

export const FILING_STATUS_OPTIONS: { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single" },
  { value: "marriedJoint", label: "Married filing jointly" },
  { value: "marriedSeparate", label: "Married filing separately" },
  { value: "headOfHousehold", label: "Head of household" },
];

export const PAY_FREQUENCY_OPTIONS: { value: PayFrequency; label: string }[] = [
  { value: "weekly", label: "Weekly (52 paychecks)" },
  { value: "biweekly", label: "Every 2 weeks (26 paychecks)" },
  { value: "semimonthly", label: "Twice a month (24 paychecks)" },
  { value: "monthly", label: "Monthly (12 paychecks)" },
];

export const STATE_OPTIONS = TAX_CONFIG.states.map((s) => ({
  value: s.code,
  label: `${s.name} — ${
    s.type === "none"
      ? "no income tax"
      : s.type === "aggregate"
        ? "aggregate method"
        : `${(s.rate * 100).toFixed(2).replace(/\.?0+$/, "")}%`
  }`,
}));

export function findState(code: string): StateTaxConfig {
  return TAX_CONFIG.states.find((s) => s.code === code) ?? TAX_CONFIG.states[0];
}

/* ---------- Helpers ---------- */

function bracketTax(taxable: number, brackets: Bracket[]): number {
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    const upper = b.upTo ?? Number.POSITIVE_INFINITY;
    if (taxable <= prev) break;
    tax += (Math.min(taxable, upper) - prev) * b.rate;
    prev = upper;
  }
  return tax;
}

function marginalRateAt(taxable: number, brackets: Bracket[]): number {
  for (const b of brackets) {
    const upper = b.upTo ?? Number.POSITIVE_INFINITY;
    if (taxable <= upper) return b.rate;
  }
  return brackets[brackets.length - 1]?.rate ?? 0;
}

export function fmtUSD(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);
}

export function fmtPct(n: number, digits = 1): string {
  return `${(n * 100).toFixed(digits)}%`;
}

export function fmtRate(n: number): string {
  return `${(n * 100).toFixed(n * 100 === Math.floor(n * 100) ? 0 : 2).replace(/\.?0+$/, "")}%`;
}

export function parseAmount(value: string): number {
  const n = Number(value.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/* ---------- Core results ---------- */

export interface WithholdingResult {
  method: TaxMethod;
  federalTax: number;
  federalRateNote: string;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  additionalMedicare: number;
  totalTax: number;
  netAmount: number;
  effectiveRate: number;
  marginalRate: number;
}

export interface FicaInfo {
  socialSecurity: number;
  medicare: number;
  additionalMedicare: number;
  socialSecurityCapped: boolean;
}

/** FICA on a single payment, given wages already earned this year. */
export function computeFica(
  pay: number,
  ytdWagesBefore: number,
  filingStatus: FilingStatus,
): FicaInfo {
  const fica = TAX_CONFIG.fica;
  const ssRemaining = Math.max(
    0,
    fica.socialSecurityWageBase - Math.min(ytdWagesBefore, fica.socialSecurityWageBase),
  );
  const socialSecurity = Math.min(pay, ssRemaining) * fica.socialSecurityRate;
  const medicare = pay * fica.medicareRate;
  const over = Math.max(
    0,
    ytdWagesBefore + pay - fica.additionalMedicareThreshold[filingStatus],
  );
  const additionalMedicare = Math.min(pay, over) * fica.additionalMedicareRate;
  return {
    socialSecurity,
    medicare,
    additionalMedicare,
    socialSecurityCapped: ssRemaining < pay - 0.005,
  };
}

export function stateRateFor(state: StateTaxConfig): number {
  return state.type === "none" ? 0 : state.rate;
}

/* ---------- Bonus calculator ---------- */

export interface BonusInput {
  bonusAmount: number;
  annualSalary: number;
  filingStatus: FilingStatus;
  stateCode: string;
  payFrequency: PayFrequency;
}

export interface BonusResult {
  percentage: WithholdingResult;
  aggregate: WithholdingResult;
  state: StateTaxConfig;
  fica: FicaInfo;
  netDifference: number;
}

export function computeBonus(input: BonusInput): BonusResult {
  const { bonusAmount, annualSalary, filingStatus, stateCode } = input;
  const federal = TAX_CONFIG.federal;
  const state = findState(stateCode);
  const fica = computeFica(bonusAmount, annualSalary, filingStatus);
  const stateRate = stateRateFor(state);
  const stateTax = bonusAmount * stateRate;

  const finish = (
    method: TaxMethod,
    federalTax: number,
    federalRateNote: string,
    marginalRate: number,
  ): WithholdingResult => {
    const totalTax =
      federalTax + stateTax + fica.socialSecurity + fica.medicare + fica.additionalMedicare;
    return {
      method,
      federalTax,
      federalRateNote,
      stateTax,
      socialSecurity: fica.socialSecurity,
      medicare: fica.medicare,
      additionalMedicare: fica.additionalMedicare,
      totalTax,
      netAmount: bonusAmount - totalTax,
      effectiveRate: bonusAmount > 0 ? totalTax / bonusAmount : 0,
      marginalRate,
    };
  };

  // Percentage (flat) method — IRS supplemental wage rate, 37% over $1M.
  const over1M = bonusAmount > 1_000_000;
  const flatRate = over1M ? federal.supplementalRateOver1M : federal.supplementalFlatRate;
  const percentage = finish(
    "percentage",
    bonusAmount * flatRate,
    over1M ? "37% federal flat rate (bonus over $1M)" : "22% federal flat supplemental rate",
    flatRate,
  );

  // Aggregate method — the bonus pushes annual taxable income into higher
  // brackets; federal tax equals the marginal impact on the yearly estimate.
  const deduction = federal.standardDeduction[filingStatus];
  const taxableRegular = Math.max(0, annualSalary - deduction);
  const brackets = federal.brackets[filingStatus];
  const taxRegular = bracketTax(taxableRegular, brackets);
  const taxWithBonus = bracketTax(taxableRegular + bonusAmount, brackets);
  const aggMarginal = marginalRateAt(taxableRegular + bonusAmount, brackets);
  const aggregate = finish(
    "aggregate",
    Math.max(0, taxWithBonus - taxRegular),
    `${fmtRate(aggMarginal)} federal marginal bracket (with bonus added)`,
    aggMarginal,
  );

  return {
    percentage,
    aggregate,
    state,
    fica,
    netDifference: aggregate.netAmount - percentage.netAmount,
  };
}

/* ---------- Overtime calculator ---------- */

export interface OvertimeInput {
  hourlyRate: number;
  regularHoursPerWeek: number;
  overtimeHoursPerWeek: number;
  filingStatus: FilingStatus;
  stateCode: string;
  payFrequency: PayFrequency;
  /** Some states exclude the 0.5x "half-time" premium from withholding. */
  excludePremium: boolean;
}

export interface OvertimeResult {
  state: StateTaxConfig;
  weeksPerPeriod: number;
  overtimeMultiplier: number;
  overtimeHourlyRate: number;
  regularGross: number;
  overtimeGross: number;
  periodGross: number;
  federalTax: number;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  additionalMedicare: number;
  totalTax: number;
  netOvertime: number;
  effectiveRate: number;
  socialSecurityCapped: boolean;
}

export function computeOvertime(input: OvertimeInput): OvertimeResult {
  const payPeriods = TAX_CONFIG.payPeriodsPerYear[input.payFrequency];
  const weeksPerPeriod = payPeriods / 52;
  const multiplier = input.excludePremium ? 1 : 1.5;
  const overtimeHourlyRate = input.hourlyRate * multiplier;
  const overtimeGross = overtimeHourlyRate * input.overtimeHoursPerWeek * weeksPerPeriod;
  const regularGross = input.hourlyRate * input.regularHoursPerWeek * weeksPerPeriod;
  const annualBase = input.hourlyRate * input.regularHoursPerWeek * 52;

  const state = findState(input.stateCode);
  const fica = computeFica(overtimeGross, annualBase, input.filingStatus);
  const federalTax = overtimeGross * TAX_CONFIG.federal.supplementalFlatRate;
  // Some states exclude overtime pay from state income tax entirely.
  const stateTax = state.overtimeExempt ? 0 : overtimeGross * stateRateFor(state);
  const totalTax =
    federalTax + stateTax + fica.socialSecurity + fica.medicare + fica.additionalMedicare;

  return {
    state,
    weeksPerPeriod,
    overtimeMultiplier: multiplier,
    overtimeHourlyRate,
    regularGross,
    overtimeGross,
    periodGross: regularGross + overtimeGross,
    federalTax,
    stateTax,
    socialSecurity: fica.socialSecurity,
    medicare: fica.medicare,
    additionalMedicare: fica.additionalMedicare,
    totalTax,
    netOvertime: overtimeGross - totalTax,
    effectiveRate: overtimeGross > 0 ? totalTax / overtimeGross : 0,
    socialSecurityCapped: fica.socialSecurityCapped,
  };
}
