import type { DashboardDecisionSummary } from '@/lib/dashboard-decision-summary';
import { buildDashboardDecisionSummary } from '@/lib/dashboard-decision-summary';
import { formatCompactUsers, formatPercent, formatUsd } from '@/lib/format';
import {
  generateScenarioAnalytics,
  type DauSeriesPoint,
  type ScenarioKPIResult,
} from '@/lib/scenario-generator';
import { TYPE_LABEL, parseScenarioFromSearchParams, type SearchParams } from '@/lib/scenario-query';
import type { Scenario, ScenarioType } from '@/types/scenario';

export type DashboardKpiTile = {
  label: string;
  value: string;
  /** Period-over-period change, e.g. +4 or -2 (percent points). */
  delta?: number;
  /** Short status when delta is not shown, e.g. "Below target", "Stable". */
  status?: string;
};

function arpuBenchmark(type: ScenarioType): number {
  switch (type) {
    case 'food': return 6;
    case 'game': return 8;
    case 'fintech': return 18;
    default: return 10;
  }
}

/** Compute DAU trend: first 2 weeks vs last 2 weeks of series. Returns % change. */
function dauTrendFromSeries(series: DauSeriesPoint[]): number | undefined {
  if (series.length < 28) return undefined;
  const first = series.slice(0, 14).reduce((s, p) => s + p.dau, 0) / 14;
  const last = series.slice(-14).reduce((s, p) => s + p.dau, 0) / 14;
  if (first <= 0) return undefined;
  return Math.round(((last - first) / first) * 100);
}

export type DashboardPageModel = {
  scenario: Scenario;
  kpis: ScenarioKPIResult;
  dauSeries: DauSeriesPoint[];
  decisionSummary: DashboardDecisionSummary;
  headerTitle: string;
  kpiTiles: DashboardKpiTile[];
};

/** Resolves URL → scenario, analytics, decision banner, and formatted KPI tiles. */
export function buildDashboardPageModel(searchParams: SearchParams): DashboardPageModel {
  const scenario = parseScenarioFromSearchParams(searchParams, { id: 'dashboard', nameKey: 'name' });
  const { kpis, dauSeries } = generateScenarioAnalytics(scenario);
  const decisionSummary = buildDashboardDecisionSummary(scenario, kpis);

  const headerTitle = `${TYPE_LABEL[scenario.type]} · ${formatCompactUsers(scenario.monthlyUsers)} MAU`;

  const dauDelta = dauTrendFromSeries(dauSeries);
  const arpuBench = arpuBenchmark(scenario.type);
  const arpuVsBench = kpis.arpu / arpuBench;
  const convPct = kpis.conversionRate * 100;

  const kpiTiles: DashboardKpiTile[] = [
    {
      label: 'DAU',
      value: formatCompactUsers(kpis.dau),
      ...(dauDelta !== undefined && { delta: dauDelta }),
    },
    {
      label: 'MAU',
      value: formatCompactUsers(kpis.mau),
      status: 'Stable',
    },
    {
      label: 'ARPU',
      value: formatUsd(kpis.arpu),
      status: arpuVsBench >= 0.9 ? 'On track' : 'Below target',
    },
    {
      label: 'Conversion',
      value: formatPercent(kpis.conversionRate),
      status: convPct >= 8 ? (convPct >= 15 ? 'Above target' : 'On track') : 'Below target',
    },
  ];

  return {
    scenario,
    kpis,
    dauSeries,
    decisionSummary,
    headerTitle,
    kpiTiles,
  };
}
