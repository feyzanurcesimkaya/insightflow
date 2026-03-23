import { TYPE_LABEL } from '@/lib/scenario-defaults';
import type { Scenario } from '@/types/scenario';

/** MAU bands used as quality signals when retention/activation are middling. */
const MAU_DISCOVERY = 50_000;
const MAU_GROWTH = 150_000;

/**
 * Auto-generate descriptive name from scenario inputs.
 * Pattern: [Quality Signal] + [Scenario Type] + "Scenario"
 * - Title Case throughout
 * - Preserve custom names at call sites (not applied when user provides a name)
 */
export function generateScenarioName(scenario: Scenario): string {
  const { type, retention, activationRate, monthlyUsers } = scenario;
  const d7 = retention.d7;
  const d30 = retention.d30;
  const vertical = TYPE_LABEL[type];

  let qualitySignal: string;
  if (d7 < 0.18 || d30 < 0.12) qualitySignal = 'Low-Retention';
  else if (d7 >= 0.3 && d30 >= 0.2) qualitySignal = 'High-Retention';
  else if (activationRate < 0.18) qualitySignal = 'Low-Activation';
  else if (activationRate >= 0.3) qualitySignal = 'High-Activation';
  else if (monthlyUsers >= MAU_GROWTH) qualitySignal = 'Scale';
  else if (monthlyUsers >= MAU_DISCOVERY) qualitySignal = 'Growth';
  else qualitySignal = 'Discovery';

  return `${qualitySignal} ${vertical} Scenario`;
}

/** Title for lists and cards when optional scenario name is blank. */
export function scenarioListTitle(scenario: Scenario): string {
  const n = scenario.name.trim();
  if (n) return n;
  return generateScenarioName(scenario);
}
