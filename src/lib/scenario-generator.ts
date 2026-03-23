import { normalizeRetentionRates } from '@/lib/normalize-retention-rates';
import type { KPI } from '@/types/kpi';
import type { RetentionRates, Scenario, ScenarioType } from '@/types/scenario';

const DEFAULT_SERIES_DAYS = 90;

/** Single point for DAU time-series charts (day index 0 = start of window). */
export interface DauSeriesPoint {
  day: number;
  dau: number;
}

/** KPIs plus a simple top-line revenue estimate from the scenario. */
export interface ScenarioKPIResult extends KPI {
  /** MAU × effective conversion × ARPU (same month). */
  monthlyRevenue: number;
}

export interface ScenarioGeneratorResult {
  kpis: ScenarioKPIResult;
  dauSeries: DauSeriesPoint[];
}

export interface ScenarioGeneratorOptions {
  /** Length of simulated DAU series (days). Default 90. */
  days?: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * How much of MAU shows up on a typical day (DAU/MAU), by vertical.
 * Weights favor checkpoints that match real usage:
 * - Food: repeat purchase rhythm → D7 matters; episodic use caps overall stickiness.
 * - Fintech: habitual checking → D1/D7 heavy; higher ceiling.
 * - Game: engagement front-loaded → D1 highest; D30 still matters for whales/core.
 */
const STICKINESS_PROFILE: Record<
  ScenarioType,
  { w1: number; w7: number; w30: number; floor: number; span: number; cap: number }
> = {
  food: {
    w1: 0.32,
    w7: 0.44,
    w30: 0.24,
    floor: 0.052,
    span: 0.34,
    cap: 0.2,
  },
  fintech: {
    w1: 0.38,
    w7: 0.44,
    w30: 0.18,
    floor: 0.085,
    span: 0.44,
    cap: 0.52,
  },
  game: {
    w1: 0.5,
    w7: 0.34,
    w30: 0.16,
    floor: 0.072,
    span: 0.42,
    cap: 0.48,
  },
};

/**
 * DAU/MAU from normalized retention and vertical. Bounded so DAU never exceeds MAU.
 */
function dauMauRatio(retention: RetentionRates, type: ScenarioType): number {
  const { d1, d7, d30 } = normalizeRetentionRates(retention);
  const p = STICKINESS_PROFILE[type];
  const blend = clamp(p.w1 * d1 + p.w7 * d7 + p.w30 * d30, 0, 1);
  return clamp(p.floor + p.span * blend, p.floor, p.cap);
}

/**
 * Share of MAU that monetizes this month (orders, paid seats, IAP, etc.).
 * Activation = qualified / setup-complete users; vertical maps that to paying/transacting share.
 */
const MONETIZATION_PROFILE: Record<ScenarioType, { slope: number; ceiling: number; floor: number }> = {
  /** Browse-heavy; many MAU are occasional — paying share stays modest. */
  food: { slope: 0.44, ceiling: 0.2, floor: 0.012 },
  /** High intent once activated; fewer users but stronger conversion to revenue. */
  fintech: { slope: 0.78, ceiling: 0.45, floor: 0.018 },
  /** Freemium curve: solid mid funnel, capped so whales don’t explode the headline rate. */
  game: { slope: 0.58, ceiling: 0.32, floor: 0.015 },
};

function normalizeActivation(scenario: Scenario): number {
  const a = scenario.activationRate;
  return clamp(a > 1 ? a * 0.01 : a, 0, 1);
}

function estimateConversionRate(scenario: Scenario): number {
  const activation = normalizeActivation(scenario);
  const { slope, ceiling, floor } = MONETIZATION_PROFILE[scenario.type];
  const monetizedShare = activation * slope;
  return clamp(monetizedShare, floor, ceiling);
}

function roundCurrency(n: number): number {
  return Math.round(n * 100) / 100;
}

function roundUsers(n: number): number {
  return Math.max(0, Math.round(n));
}

/**
 * Lightweight weekly seasonality + mild drift so charts look organic without random noise.
 * Vertical nudges amplitude slightly (games weekend-heavy, fintech weekday-heavy) — kept subtle.
 */
function simulateDauSeries(baseDau: number, days: number, type: ScenarioType): DauSeriesPoint[] {
  const series: DauSeriesPoint[] = [];
  const safeBase = Math.max(1, baseDau);

  const weekendAmp =
    type === 'game' ? 0.085 : type === 'food' ? 0.055 : type === 'fintech' ? 0.04 : 0.06;

  for (let day = 0; day < days; day += 1) {
    const weeklyCycle = 1 + weekendAmp * Math.sin((day / 7) * 2 * Math.PI);
    const gentleTrend = 1 + (day / Math.max(1, days - 1)) * (type === 'fintech' ? 0.05 : 0.08);
    const dau = roundUsers(safeBase * weeklyCycle * gentleTrend);
    series.push({ day, dau });
  }

  return series;
}

/**
 * Derive KPIs and a DAU time series from a scenario using simple, interpretable formulas.
 *
 * - DAU = MAU × vertical-specific DAU/MAU(retention)
 * - Conversion = f(activation) with vertical slope/ceiling (monetized MAU share)
 * - Monthly revenue = MAU × conversion × ARPU
 */
export function generateScenarioAnalytics(
  scenario: Scenario,
  options: ScenarioGeneratorOptions = {},
): ScenarioGeneratorResult {
  const days = options.days ?? DEFAULT_SERIES_DAYS;
  const retentionRates = normalizeRetentionRates(scenario.retention);

  const mau = Math.max(0, scenario.monthlyUsers);
  const stickiness = dauMauRatio(scenario.retention, scenario.type);
  const dau = roundUsers(mau * stickiness);

  const conversionRate = estimateConversionRate(scenario);
  const monthlyRevenue = roundCurrency(mau * conversionRate * scenario.arpu);

  const kpis: ScenarioKPIResult = {
    dau,
    mau,
    arpu: scenario.arpu,
    conversionRate,
    retentionRates,
    monthlyRevenue,
  };

  const dauSeries = simulateDauSeries(dau, Math.max(7, Math.floor(days)), scenario.type);

  return { kpis, dauSeries };
}
