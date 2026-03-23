/**
 * Insight engine: detects meaningful patterns in simulation results.
 * Surfaces warnings and observations to support decision-making.
 */

import type { SimulationOutput } from './simulationEngine';

export interface InsightInput {
  simulation: SimulationOutput;
  /** Cost per install ($) */
  cpi: number;
  /** New CPI after change */
  newCpi: number;
  /** Price change in percent */
  priceChangePct: number;
  /** Retention change in percent */
  retentionChangePct: number;
  /** CPI change in percent */
  cpiChangePct: number;
}

export interface InsightOutput {
  insights: string[];
}

const CPI_INCREASE_THRESHOLD = 10; // % increase to flag

export function runInsights(input: InsightInput): InsightOutput {
  const {
    simulation,
    cpi,
    newCpi,
    priceChangePct,
    retentionChangePct,
    cpiChangePct,
  } = input;

  const { estimatedLtv, revenueDeltaPct } = simulation;
  const insights: string[] = [];

  // LTV below CPI = unprofitable acquisition
  if (estimatedLtv < cpi) {
    insights.push(
      'Warning: Your LTV is lower than CPI. This indicates unprofitable user acquisition.',
    );
  }

  // Revenue up, retention down = pricing-driven growth, may not sustain
  if (revenueDeltaPct > 0 && retentionChangePct < 0) {
    insights.push(
      'Revenue growth is driven by pricing, but retention is weakening. This may not be sustainable.',
    );
  }

  // CPI rising significantly
  if (cpiChangePct >= CPI_INCREASE_THRESHOLD) {
    insights.push(
      'User acquisition cost is rising. Scaling may become inefficient.',
    );
  }

  // New LTV below new CPI after changes
  if (estimatedLtv < newCpi && newCpi > cpi) {
    insights.push(
      'Projected LTV trails the increased CPI. Consider retention or monetization improvements before scaling spend.',
    );
  }

  // Payback very long (>12 months)
  if (simulation.paybackMonths > 12) {
    insights.push(
      `Payback period is ~${simulation.paybackMonths.toFixed(0)} months. Long payback increases risk if retention or ARPU slips.`,
    );
  }

  return { insights };
}
