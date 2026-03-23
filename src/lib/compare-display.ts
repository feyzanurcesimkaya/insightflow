import { formatCompactUsers, formatPercent, formatUsd } from '@/lib/format';

export type CompareDeltaTone = 'positive' | 'negative' | 'neutral';

export function toneForNumericDelta(delta: number): CompareDeltaTone {
  if (delta > 0) return 'positive';
  if (delta < 0) return 'negative';
  return 'neutral';
}

export function formatSignedUserDelta(delta: number): string {
  return `${delta >= 0 ? '+' : '−'}${formatCompactUsers(Math.abs(delta))}`;
}

export function formatSignedPercentPointsDelta(delta: number): string {
  return `${delta >= 0 ? '+' : '−'}${formatPercent(Math.abs(delta))} pts`;
}

export function formatSignedUsdDelta(delta: number): string {
  return `${delta >= 0 ? '+' : '−'}${formatUsd(Math.abs(delta))}`;
}
