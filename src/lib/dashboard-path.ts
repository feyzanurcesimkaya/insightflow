import { serializeScenarioToDashboardQuery } from '@/lib/scenario-query';
import type { Scenario } from '@/types/scenario';

export function dashboardPathForScenario(scenario: Scenario): string {
  return `/dashboard?${serializeScenarioToDashboardQuery(scenario)}`;
}
