import type { KPI } from '@/types/kpi';
import type { Scenario } from '@/types/scenario';

export interface ScenarioComparable {
  label: string;
  scenario: Scenario;
  kpis: KPI;
}

export interface MetricDiff {
  a: number;
  b: number;
  /** Always B − A */
  delta: number;
}

/** What primarily determined the winner (for messaging). */
export type ComparisonWinDriver = 'retention' | 'revenue' | 'scale' | 'dau' | 'tie';

export const COMPARISON_DRIVER_LABEL: Record<ComparisonWinDriver, string> = {
  retention: 'Retention-led',
  revenue: 'Revenue-led',
  scale: 'Scale-led',
  dau: 'Engagement-led',
  tie: 'Effectively tied',
};

export interface ScenarioComparisonResult {
  differences: {
    retentionD30: MetricDiff;
    retentionD7: MetricDiff;
    /** MAU × conversion × ARPU (same basis as scenario generator). */
    revenue: MetricDiff;
    /** Addressable scale (growth input). */
    growthMau: MetricDiff;
    /** Simulated daily active users. */
    dau: MetricDiff;
  };
  winner: 'A' | 'B';
  /** Short strategic explanation (1–2 sentences). */
  reason: string;
  /** One-line decision CTA, e.g. “Focus on Case B due to…”. */
  ctaLine: string;
  driver: ComparisonWinDriver;
}

/** Ignore sub‑1.2pp noise when calling retention “the same band”. */
const RETENTION_EPS = 0.012;

/** Treat revenue as tied if within 1.5% of the larger value. */
const REVENUE_REL_EPS = 0.015;

function estimatedMonthlyRevenue(kpis: KPI): number {
  return kpis.mau * kpis.conversionRate * kpis.arpu;
}

function revenueTied(a: number, b: number): boolean {
  const hi = Math.max(a, b, 1);
  return Math.abs(b - a) <= hi * REVENUE_REL_EPS;
}

function buildDifferences(a: ScenarioComparable, b: ScenarioComparable): ScenarioComparisonResult['differences'] {
  const reva = estimatedMonthlyRevenue(a.kpis);
  const revb = estimatedMonthlyRevenue(b.kpis);

  return {
    retentionD30: {
      a: a.kpis.retentionRates.d30,
      b: b.kpis.retentionRates.d30,
      delta: b.kpis.retentionRates.d30 - a.kpis.retentionRates.d30,
    },
    retentionD7: {
      a: a.kpis.retentionRates.d7,
      b: b.kpis.retentionRates.d7,
      delta: b.kpis.retentionRates.d7 - a.kpis.retentionRates.d7,
    },
    revenue: { a: reva, b: revb, delta: revb - reva },
    growthMau: { a: a.kpis.mau, b: b.kpis.mau, delta: b.kpis.mau - a.kpis.mau },
    dau: { a: a.kpis.dau, b: b.kpis.dau, delta: b.kpis.dau - a.kpis.dau },
  };
}

function ctaForWinner(
  winnerLabel: string,
  loserLabel: string,
  driver: ComparisonWinDriver,
): string {
  switch (driver) {
    case 'retention':
      return `Recommend ${winnerLabel}. ${loserLabel} won't scale on weak retention.`;
    case 'revenue':
      return `Recommend ${winnerLabel}. ${loserLabel} underperforms on revenue.`;
    case 'scale':
      return `Recommend ${winnerLabel}. ${loserLabel} lacks scale to compound.`;
    case 'dau':
      return `Recommend ${winnerLabel}. ${loserLabel} underperforms on engagement.`;
    case 'tie':
      return `No clear winner. Decide on strategy, risk, or factors outside this model.`;
    default:
      return `Recommend ${winnerLabel}.`;
  }
}

/**
 * Pick a winner with product-style precedence: **retention → revenue → growth (MAU) → DAU**.
 * Ties at each step fall through to the next; all ties default to **A** for stability.
 */
export function compareScenarios(a: ScenarioComparable, b: ScenarioComparable): ScenarioComparisonResult {
  const differences = buildDifferences(a, b);
  const { retentionD30, revenue, growthMau, dau } = differences;

  const d30a = retentionD30.a;
  const d30b = retentionD30.b;

  let winner: 'A' | 'B';
  let reason: string;
  let driver: ComparisonWinDriver;

  if (Math.abs(d30b - d30a) > RETENTION_EPS) {
    winner = d30a > d30b ? 'A' : 'B';
    const win = winner === 'A' ? a : b;
    const lose = winner === 'A' ? b : a;
    driver = 'retention';
    reason = `${win.label} leads on D30 retention. ${lose.label} won't scale. Weak retention compounds into churn.`;
    return {
      differences,
      winner,
      reason,
      driver,
      ctaLine: ctaForWinner(win.label, lose.label, driver),
    };
  }

  if (!revenueTied(revenue.a, revenue.b)) {
    winner = revenue.a > revenue.b ? 'A' : 'B';
    const win = winner === 'A' ? a : b;
    const lose = winner === 'A' ? b : a;
    driver = 'revenue';
    reason = `Retention tied. ${win.label} wins on revenue; ${lose.label} underperforms on monetization.`;
    return {
      differences,
      winner,
      reason,
      driver,
      ctaLine: ctaForWinner(win.label, lose.label, driver),
    };
  }

  if (growthMau.a !== growthMau.b) {
    winner = growthMau.a > growthMau.b ? 'A' : 'B';
    const win = winner === 'A' ? a : b;
    const lose = winner === 'A' ? b : a;
    driver = 'scale';
    reason = `${win.label} has more scale. ${lose.label} lacks MAU headroom to compound.`;
    return {
      differences,
      winner,
      reason,
      driver,
      ctaLine: ctaForWinner(win.label, lose.label, driver),
    };
  }

  if (dau.a !== dau.b) {
    winner = dau.a > dau.b ? 'A' : 'B';
    const win = winner === 'A' ? a : b;
    const lose = winner === 'A' ? b : a;
    driver = 'dau';
    reason = `${win.label} edges ahead on DAU. ${lose.label} underperforms on engagement. Fix before scaling.`;
    return {
      differences,
      winner,
      reason,
      driver,
      ctaLine: ctaForWinner(win.label, lose.label, driver),
    };
  }

  winner = 'A';
  driver = 'tie';
  reason =
    'Tied on retention, revenue, scale, and DAU. Decide on strategy, risk, or factors not in the model.';
  return {
    differences,
    winner,
    reason,
    driver,
    ctaLine: 'No clear winner. Decide on strategy, risk, or factors outside this model.',
  };
}
