import type { Scenario } from '@/types/scenario';

export const COMPARE_DEMO_SCENARIO_A: Scenario = {
  id: 'compare-mock-a',
  name: 'Case A',
  type: 'food',
  monthlyUsers: 72_000,
  activationRate: 0.2,
  retention: { d1: 0.36, d7: 0.22, d30: 0.13 },
  arpu: 4.8,
};

export const COMPARE_DEMO_SCENARIO_B: Scenario = {
  id: 'compare-mock-b',
  name: 'Case B',
  type: 'fintech',
  monthlyUsers: 38_000,
  activationRate: 0.26,
  retention: { d1: 0.5, d7: 0.35, d30: 0.21 },
  arpu: 13.5,
};
