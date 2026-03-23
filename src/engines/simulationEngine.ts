/**
 * Simulation engine: projects revenue and LTV under input changes.
 * Simple, readable formulas for decision intelligence.
 */

export interface SimulationInputs {
  /** D1 retention (0–1) */
  retentionD1: number;
  /** D7 retention (0–1) */
  retentionD7: number;
  /** Average revenue per user ($) */
  arpu: number;
  /** Cost per install ($) */
  cpi: number;
  /** Price change in percent, e.g. +10 or -5 */
  priceChangePct: number;
  /** Retention change in percent, e.g. +5 or -2 */
  retentionChangePct: number;
  /** CPI change in percent, e.g. -15 or +10 */
  cpiChangePct: number;
  /** MAU for revenue projection */
  mau: number;
}

export interface SimulationOutput {
  /** Original revenue (before changes) */
  originalRevenue: number;
  /** Projected revenue after changes */
  newRevenue: number;
  /** Revenue delta ($) */
  revenueDelta: number;
  /** Revenue delta (%) */
  revenueDeltaPct: number;
  /** Estimated LTV per user ($) */
  estimatedLtv: number;
  /** Payback period (months to recover CPI) */
  paybackMonths: number;
}

/**
 * Apply percent change to a value.
 * e.g. applyChange(100, 10) => 110
 */
function applyChange(base: number, changePct: number): number {
  return base * (1 + changePct / 100);
}

/**
 * Simple LTV: ARPU × effective lifetime.
 * Lifetime approximated from D7 (users who retain 7 days tend to stay ~12 months).
 */
function estimateLtv(arpu: number, d7: number): number {
  // D7 correlates with expected lifetime months; cap at 24
  const lifetimeMonths = Math.min(24, 4 + d7 * 20);
  return arpu * lifetimeMonths;
}

export function runSimulation(inputs: SimulationInputs): SimulationOutput {
  const {
    retentionD1,
    retentionD7,
    arpu,
    cpi,
    priceChangePct,
    retentionChangePct,
    cpiChangePct,
    mau,
  } = inputs;

  // Conversion proxy: blend of D1/D7 (simplified funnel)
  const conversionBlend = retentionD1 * 0.4 + retentionD7 * 0.6;

  // Apply changes
  const newArpu = applyChange(arpu, priceChangePct);
  const newD1 = Math.min(1, retentionD1 * (1 + retentionChangePct / 100));
  const newD7 = Math.min(1, retentionD7 * (1 + retentionChangePct / 100));
  const newConversionBlend = newD1 * 0.4 + newD7 * 0.6;

  // Revenue = MAU × conversion blend × ARPU
  const originalRevenue = mau * conversionBlend * arpu;
  const newRevenue = mau * newConversionBlend * newArpu;
  const revenueDelta = newRevenue - originalRevenue;
  const revenueDeltaPct = originalRevenue > 0 ? (revenueDelta / originalRevenue) * 100 : 0;

  // LTV from new metrics
  const estimatedLtv = estimateLtv(newArpu, newD7);

  // Payback: how many months of ARPU to cover CPI
  const paybackMonths = newArpu > 0 ? cpi / newArpu : 0;

  return {
    originalRevenue,
    newRevenue,
    revenueDelta,
    revenueDeltaPct,
    estimatedLtv,
    paybackMonths,
  };
}
