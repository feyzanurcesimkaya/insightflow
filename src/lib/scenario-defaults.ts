import type { ScenarioType } from '@/types/scenario';

export const TYPE_LABEL: Record<ScenarioType, string> = {
  food: 'Food',
  fintech: 'Fintech',
  game: 'Game',
};

/** Canonical defaults (0–1 rates) used by URL parsing, generator, and forms. */
export const SCENARIO_DEFAULTS: Record<
  ScenarioType,
  { mau: number; act: number; d1: number; d7: number; d30: number; arpu: number }
> = {
  food: { mau: 85_000, act: 0.22, d1: 0.38, d7: 0.24, d30: 0.14, arpu: 5.2 },
  fintech: { mau: 42_000, act: 0.28, d1: 0.52, d7: 0.38, d30: 0.22, arpu: 14 },
  game: { mau: 120_000, act: 0.35, d1: 0.45, d7: 0.28, d30: 0.16, arpu: 6.8 },
};

export interface ScenarioFormDefaults {
  monthlyUsers: number;
  activationPct: number;
  d1: number;
  d7: number;
  d30: number;
  arpu: number;
}

/** Form-friendly percentages derived from {@link SCENARIO_DEFAULTS} (single source of truth). */
export function getScenarioFormDefaults(type: ScenarioType): ScenarioFormDefaults {
  const d = SCENARIO_DEFAULTS[type];
  return {
    monthlyUsers: d.mau,
    activationPct: Math.round(d.act * 100),
    d1: Math.round(d.d1 * 100),
    d7: Math.round(d.d7 * 100),
    d30: Math.round(d.d30 * 100),
    arpu: d.arpu,
  };
}

/** String form field values for controlled inputs (modal, etc.). */
export function getScenarioFormFieldStrings(type: ScenarioType) {
  const d = getScenarioFormDefaults(type);
  return {
    monthlyUsers: String(d.monthlyUsers),
    activationPct: String(d.activationPct),
    d1: String(d.d1),
    d7: String(d.d7),
    d30: String(d.d30),
    arpu: String(d.arpu),
  };
}
