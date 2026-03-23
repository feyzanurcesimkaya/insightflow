import type { RetentionRates, Scenario, ScenarioType } from '@/types/scenario';

const STORAGE_KEY = 'insightflow:saved-scenarios:v1';
const MAX_ENTRIES = 50;

export type SavedScenarioEntry = {
  id: string;
  savedAt: string;
  scenario: Scenario;
};

function isScenarioType(x: unknown): x is ScenarioType {
  return x === 'food' || x === 'fintech' || x === 'game';
}

function isRetention(o: unknown): o is RetentionRates {
  if (!o || typeof o !== 'object') return false;
  const r = o as Record<string, unknown>;
  return (
    typeof r.d1 === 'number' &&
    typeof r.d7 === 'number' &&
    typeof r.d30 === 'number' &&
    Number.isFinite(r.d1) &&
    Number.isFinite(r.d7) &&
    Number.isFinite(r.d30)
  );
}

function isScenario(o: unknown): o is Scenario {
  if (!o || typeof o !== 'object') return false;
  const s = o as Record<string, unknown>;
  if (typeof s.id !== 'string' || !s.id) return false;
  if (typeof s.name !== 'string') return false;
  if (!isScenarioType(s.type)) return false;
  if (typeof s.monthlyUsers !== 'number' || !Number.isFinite(s.monthlyUsers)) return false;
  if (typeof s.activationRate !== 'number' || !Number.isFinite(s.activationRate)) return false;
  if (!isRetention(s.retention)) return false;
  if (typeof s.arpu !== 'number' || !Number.isFinite(s.arpu)) return false;
  return true;
}

function parseEntries(raw: string | null): SavedScenarioEntry[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    const out: SavedScenarioEntry[] = [];
    for (const row of data) {
      if (!row || typeof row !== 'object') continue;
      const r = row as Record<string, unknown>;
      if (typeof r.id !== 'string' || typeof r.savedAt !== 'string') continue;
      if (!isScenario(r.scenario)) continue;
      out.push({ id: r.id, savedAt: r.savedAt, scenario: r.scenario });
    }
    return out;
  } catch {
    return [];
  }
}

export function readSavedScenarioEntries(): SavedScenarioEntry[] {
  if (typeof window === 'undefined') return [];
  return parseEntries(window.localStorage.getItem(STORAGE_KEY));
}

export function writeSavedScenarioEntries(entries: SavedScenarioEntry[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

/** Insert or replace by scenario id; newest first; cap list length. */
export function persistScenarioToSavedList(scenario: Scenario): SavedScenarioEntry[] {
  const prev = readSavedScenarioEntries();
  const entry: SavedScenarioEntry = {
    id: scenario.id,
    savedAt: new Date().toISOString(),
    scenario,
  };
  const without = prev.filter((e) => e.id !== scenario.id);
  const next = [entry, ...without].slice(0, MAX_ENTRIES);
  writeSavedScenarioEntries(next);
  return next;
}

export function removeSavedScenarioEntry(id: string): SavedScenarioEntry[] {
  const prev = readSavedScenarioEntries();
  const next = prev.filter((e) => e.id !== id);
  writeSavedScenarioEntries(next);
  return next;
}
