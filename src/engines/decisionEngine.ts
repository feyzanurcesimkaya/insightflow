/**
 * Decision engine: turns simulation output into a recommendation.
 * Consumes simulationEngine output and produces human-readable guidance.
 */

import type { SimulationOutput } from './simulationEngine';

export interface DecisionInput {
  simulation: SimulationOutput;
  /** Applied price change % */
  priceChangePct: number;
  /** Applied retention change % */
  retentionChangePct: number;
  /** Applied CPI change % */
  cpiChangePct: number;
}

export interface DecisionOutput {
  recommendation: string;
  explanation: string;
}

function formatRevenue(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
}

export function runDecision(input: DecisionInput): DecisionOutput {
  const { simulation, priceChangePct, retentionChangePct, cpiChangePct } = input;
  const { revenueDeltaPct, newRevenue, estimatedLtv, paybackMonths } = simulation;

  const changes: string[] = [];
  if (priceChangePct !== 0) changes.push(`price ${priceChangePct > 0 ? '+' : ''}${priceChangePct}%`);
  if (retentionChangePct !== 0) changes.push(`retention ${retentionChangePct > 0 ? '+' : ''}${retentionChangePct}%`);
  if (cpiChangePct !== 0) changes.push(`CPI ${cpiChangePct > 0 ? '+' : ''}${cpiChangePct}%`);

  const changeSummary = changes.length > 0 ? changes.join(', ') : 'no changes';

  // Recommendation logic
  let recommendation: string;
  let explanation: string;

  if (revenueDeltaPct > 5) {
    const primary = priceChangePct > 0 ? 'Price increase' : retentionChangePct > 0 ? 'Retention improvement' : 'CPI reduction';
    recommendation = `${primary} could improve revenue by ~${revenueDeltaPct.toFixed(0)}%.`;
    explanation = `Projected revenue: ${formatRevenue(newRevenue)}. LTV: ${formatRevenue(estimatedLtv)}. Payback: ~${paybackMonths.toFixed(1)} months.`;
  } else if (revenueDeltaPct < -5) {
    recommendation = `These changes may reduce revenue by ~${Math.abs(revenueDeltaPct).toFixed(0)}%. Reconsider.`;
    explanation = `Retention or price drop likely outweighs gains.`;
  } else if (priceChangePct > 0 && retentionChangePct < 0) {
    recommendation = `Increase price by ${priceChangePct}% could improve revenue, but may slightly reduce retention.`;
    explanation = `Net impact: ${revenueDeltaPct >= 0 ? 'positive' : 'mixed'}. Monitor D7 after launch.`;
  } else if (retentionChangePct > 0 && priceChangePct <= 0) {
    recommendation = `Retention gains (+${retentionChangePct}%) support growth; consider testing a modest price increase.`;
    explanation = `Revenue delta: ${revenueDeltaPct >= 0 ? '+' : ''}${revenueDeltaPct.toFixed(1)}%.`;
  } else if (cpiChangePct < 0 && revenueDeltaPct >= 0) {
    recommendation = `Lower CPI helps unit economics. Combined with ${changeSummary}, revenue holds or improves.`;
    explanation = `Projected revenue: ${formatRevenue(newRevenue)}.`;
  } else {
    recommendation = `With ${changeSummary}, impact is marginal (±${Math.abs(revenueDeltaPct).toFixed(0)}%).`;
    explanation = `Run a small test before scaling changes.`;
  }

  return { recommendation, explanation };
}
