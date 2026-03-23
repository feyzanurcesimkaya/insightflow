/** Stable unique id for a scenario instance (persisted rows, etc.). */
export function createScenarioId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
