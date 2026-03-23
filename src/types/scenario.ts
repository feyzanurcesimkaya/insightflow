export type ScenarioType = 'food' | 'fintech' | 'game';

/** Day-based retention fractions (e.g. 0–1 or 0–100, consistent across the app). */
export interface RetentionRates {
  d1: number;
  d7: number;
  d30: number;
}

export interface Scenario {
  id: string;
  name: string;
  type: ScenarioType;
  monthlyUsers: number;
  activationRate: number;
  retention: RetentionRates;
  arpu: number;
}
