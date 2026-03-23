import type { RetentionRates } from '@/types/scenario';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Treat retention inputs as 0–1; if any checkpoint is > 1, assume 0–100 scale. */
export function normalizeRetentionRates(r: RetentionRates): RetentionRates {
  const max = Math.max(r.d1, r.d7, r.d30);
  const scale = max > 1 ? 0.01 : 1;
  return {
    d1: clamp(r.d1 * scale, 0, 1),
    d7: clamp(r.d7 * scale, 0, 1),
    d30: clamp(r.d30 * scale, 0, 1),
  };
}
