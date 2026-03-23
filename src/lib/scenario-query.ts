import { generateScenarioName } from '@/lib/scenario-display';
import { SCENARIO_DEFAULTS, TYPE_LABEL } from '@/lib/scenario-defaults';
import { firstSearchParam, type AppSearchParams } from '@/lib/search-params';
import type { Scenario, ScenarioType } from '@/types/scenario';

export type { AppSearchParams as SearchParams } from '@/lib/search-params';

export { TYPE_LABEL, SCENARIO_DEFAULTS } from '@/lib/scenario-defaults';

export function parseScenarioType(raw: string | undefined): ScenarioType {
  if (raw === 'fintech' || raw === 'game' || raw === 'food') return raw;
  return 'food';
}

function parseNumber(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

/** Accepts decimal string (0.22) or 0–100 percent. */
export function parseUnitInterval(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  if (n > 1) return Math.min(1, Math.max(0, n / 100));
  return Math.min(1, Math.max(0, n));
}

export interface ParseScenarioFromSearchParamsOptions {
  /** Query key prefix, e.g. `a_` → `a_type`, `a_mau`. Empty → `type`, `mau`. */
  prefix?: string;
  id: string;
  /** Overrides default `${vertical} scenario` when set and no `nameKey` value. */
  defaultName?: string;
  /** Optional query key for custom label (e.g. `a_name`). */
  nameKey?: string;
}

/**
 * Build a {@link Scenario} from URL search params (dashboard or compare).
 */
export function parseScenarioFromSearchParams(
  params: AppSearchParams,
  options: ParseScenarioFromSearchParamsOptions,
): Scenario {
  const prefix = options.prefix ?? '';
  const type = parseScenarioType(firstSearchParam(params, `${prefix}type`));
  const d = SCENARIO_DEFAULTS[type];
  const customName = options.nameKey ? firstSearchParam(params, options.nameKey) : undefined;
  const fallbackName = options.defaultName ?? `${TYPE_LABEL[type]} Scenario`;

  const scenario: Scenario = {
    id: options.id,
    name: customName?.trim() || fallbackName,
    type,
    monthlyUsers: Math.max(0, Math.round(parseNumber(firstSearchParam(params, `${prefix}mau`), d.mau))),
    activationRate: parseUnitInterval(firstSearchParam(params, `${prefix}act`), d.act),
    retention: {
      d1: parseUnitInterval(firstSearchParam(params, `${prefix}d1`), d.d1),
      d7: parseUnitInterval(firstSearchParam(params, `${prefix}d7`), d.d7),
      d30: parseUnitInterval(firstSearchParam(params, `${prefix}d30`), d.d30),
    },
    arpu: Math.max(0, parseNumber(firstSearchParam(params, `${prefix}arpu`), d.arpu)),
  };

  if (!customName?.trim() && !options.defaultName) {
    scenario.name = generateScenarioName(scenario);
  }

  return scenario;
}

/** Serialize scenario for `/dashboard` query string (no leading `?`). */
export function serializeScenarioToDashboardQuery(scenario: Scenario): string {
  const q = new URLSearchParams();
  q.set('type', scenario.type);
  q.set('mau', String(scenario.monthlyUsers));
  q.set('act', String(scenario.activationRate));
  q.set('d1', String(scenario.retention.d1));
  q.set('d7', String(scenario.retention.d7));
  q.set('d30', String(scenario.retention.d30));
  q.set('arpu', String(scenario.arpu));
  const trimmedName = scenario.name.trim();
  if (trimmedName) q.set('name', trimmedName);
  return q.toString();
}

function percentToUnit(percent: number): number {
  return Math.min(1, Math.max(0, percent / 100));
}

/**
 * Build a {@link Scenario} from UI fields where retention and activation are 0–100 percentages.
 */
export function scenarioFromPercentForm(input: {
  id: string;
  name?: string;
  type: ScenarioType;
  monthlyUsers: number;
  activationPct: number;
  retentionPct: { d1: number; d7: number; d30: number };
  arpu: number;
}): Scenario {
  return {
    id: input.id,
    name: input.name ?? '',
    type: input.type,
    monthlyUsers: Math.max(0, Math.round(input.monthlyUsers)),
    activationRate: percentToUnit(input.activationPct),
    retention: {
      d1: percentToUnit(input.retentionPct.d1),
      d7: percentToUnit(input.retentionPct.d7),
      d30: percentToUnit(input.retentionPct.d30),
    },
    arpu: Math.max(0, input.arpu),
  };
}
