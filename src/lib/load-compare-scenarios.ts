import { COMPARE_DEMO_SCENARIO_A, COMPARE_DEMO_SCENARIO_B } from '@/data/compare-demo-scenarios';
import { hasCompareUrlParams } from '@/lib/compare-url';
import { parseScenarioFromSearchParams } from '@/lib/scenario-query';
import type { AppSearchParams } from '@/lib/search-params';
import type { Scenario } from '@/types/scenario';

export interface LoadedCompareScenarios {
  fromQuery: boolean;
  scenarioA: Scenario;
  scenarioB: Scenario;
}

export function loadCompareScenarios(params: AppSearchParams): LoadedCompareScenarios {
  const fromQuery = hasCompareUrlParams(params);

  if (!fromQuery) {
    return {
      fromQuery: false,
      scenarioA: COMPARE_DEMO_SCENARIO_A,
      scenarioB: COMPARE_DEMO_SCENARIO_B,
    };
  }

  return {
    fromQuery: true,
    scenarioA: parseScenarioFromSearchParams(params, {
      id: 'compare-a',
      prefix: 'a_',
      nameKey: 'a_name',
      defaultName: 'Case A',
    }),
    scenarioB: parseScenarioFromSearchParams(params, {
      id: 'compare-b',
      prefix: 'b_',
      nameKey: 'b_name',
      defaultName: 'Case B',
    }),
  };
}
