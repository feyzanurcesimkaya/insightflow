import type { CompareDeltaTone } from '@/lib/compare-display';
import {
  formatSignedPercentPointsDelta,
  formatSignedUsdDelta,
  formatSignedUserDelta,
  toneForNumericDelta,
} from '@/lib/compare-display';
import { compareScenarios } from '@/lib/comparison';
import { COMPARE_SCENARIO_LABEL } from '@/lib/compare-scenario-labels';
import { dashboardPathForScenario } from '@/lib/dashboard-path';
import { formatCompactUsers, formatPercent, formatUsd } from '@/lib/format';
import { generateScenarioAnalytics } from '@/lib/scenario-generator';
import { loadCompareScenarios } from '@/lib/load-compare-scenarios';
import { TYPE_LABEL, type SearchParams } from '@/lib/scenario-query';
import type { Scenario } from '@/types/scenario';

/** Below this |D7 delta|, omit the secondary delta hint (noise / identical). */
export const COMPARE_RETENTION_D7_DELTA_HINT_THRESHOLD = 0.0005;

export type CompareMetricRowView = {
  label: string;
  description: string;
  aText: string;
  bText: string;
  deltaText: string;
  deltaTone: CompareDeltaTone;
  aHint?: string;
  bHint?: string;
  deltaHint?: string;
};

export type ComparePageModel = {
  fromQuery: boolean;
  scenarioA: Scenario;
  scenarioB: Scenario;
  headerDescription: string;
  winnerLabel: string;
  winnerScenario: Scenario;
  comparison: ReturnType<typeof compareScenarios>;
  hero: {
    dashboardHref: string;
    alternateDashboardHref?: string;
    alternateLabel?: string;
  };
  previewMeta: {
    a: string;
    b: string;
  };
  winnerPreviewFlags: { a: boolean; b: boolean };
  metricRows: CompareMetricRowView[];
  dashboardLinks: { aHref: string; bHref: string };
};

function buildMetricRows(
  scenarioA: Scenario,
  scenarioB: Scenario,
  kpisA: ReturnType<typeof generateScenarioAnalytics>['kpis'],
  kpisB: ReturnType<typeof generateScenarioAnalytics>['kpis'],
  comparison: ReturnType<typeof compareScenarios>,
): CompareMetricRowView[] {
  const { differences } = comparison;
  const d7Diff = differences.retentionD7.delta;
  const arpuDiff = scenarioB.arpu - scenarioA.arpu;

  return [
    {
      label: 'DAU',
      description: 'Daily actives.',
      aText: formatCompactUsers(kpisA.dau),
      bText: formatCompactUsers(kpisB.dau),
      deltaText: formatSignedUserDelta(differences.dau.delta),
      deltaTone: toneForNumericDelta(differences.dau.delta),
    },
    {
      label: 'Retention',
      description: 'D30 retention. Key driver.',
      aText: formatPercent(kpisA.retentionRates.d30, 1),
      bText: formatPercent(kpisB.retentionRates.d30, 1),
      aHint: `D7 ${formatPercent(kpisA.retentionRates.d7, 0)}`,
      bHint: `D7 ${formatPercent(kpisB.retentionRates.d7, 0)}`,
      deltaText: formatSignedPercentPointsDelta(differences.retentionD30.delta),
      deltaTone: toneForNumericDelta(differences.retentionD30.delta),
      deltaHint:
        Math.abs(d7Diff) > COMPARE_RETENTION_D7_DELTA_HINT_THRESHOLD
          ? `D7 ${formatSignedPercentPointsDelta(d7Diff)}`
          : undefined,
    },
    {
      label: 'ARPU',
      description: 'Revenue per user.',
      aText: formatUsd(scenarioA.arpu),
      bText: formatUsd(scenarioB.arpu),
      deltaText: formatSignedUsdDelta(arpuDiff),
      deltaTone: toneForNumericDelta(arpuDiff),
    },
  ];
}

/** Assembles compare route data: scenarios, verdict, and preformatted metric rows. */
export function buildComparePageModel(searchParams: SearchParams): ComparePageModel {
  const { fromQuery, scenarioA, scenarioB } = loadCompareScenarios(searchParams);
  const { kpis: kpisA } = generateScenarioAnalytics(scenarioA);
  const { kpis: kpisB } = generateScenarioAnalytics(scenarioB);

  const comparison = compareScenarios(
    { label: COMPARE_SCENARIO_LABEL.A, scenario: scenarioA, kpis: kpisA },
    { label: COMPARE_SCENARIO_LABEL.B, scenario: scenarioB, kpis: kpisB },
  );

  const { winner, driver } = comparison;
  const winnerLabel = winner === 'A' ? COMPARE_SCENARIO_LABEL.A : COMPARE_SCENARIO_LABEL.B;
  const winnerScenario = winner === 'A' ? scenarioA : scenarioB;
  const isTie = driver === 'tie';

  return {
    fromQuery,
    scenarioA,
    scenarioB,
    headerDescription: fromQuery
      ? 'Your cases from the URL. The recommendation is modeled. Use your judgment to validate.'
      : 'Sample comparison. Add a_* / b_* params to compare your own cases.',
    winnerLabel,
    winnerScenario,
    comparison,
    hero: {
      dashboardHref: dashboardPathForScenario(winnerScenario),
      alternateDashboardHref: isTie ? dashboardPathForScenario(scenarioB) : undefined,
      alternateLabel: isTie ? COMPARE_SCENARIO_LABEL.B : undefined,
    },
    previewMeta: {
      a: `${TYPE_LABEL[scenarioA.type]} · ${formatCompactUsers(scenarioA.monthlyUsers)} MAU`,
      b: `${TYPE_LABEL[scenarioB.type]} · ${formatCompactUsers(scenarioB.monthlyUsers)} MAU`,
    },
    winnerPreviewFlags: {
      a: !isTie && winner === 'A',
      b: !isTie && winner === 'B',
    },
    metricRows: buildMetricRows(scenarioA, scenarioB, kpisA, kpisB, comparison),
    dashboardLinks: {
      aHref: dashboardPathForScenario(scenarioA),
      bHref: dashboardPathForScenario(scenarioB),
    },
  };
}
