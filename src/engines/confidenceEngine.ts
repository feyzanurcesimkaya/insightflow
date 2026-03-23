/**
 * Confidence engine: scores recommendation reliability (60–95%).
 * Based on consistency and magnitude of input changes.
 */

export interface ConfidenceInput {
  priceChangePct: number;
  retentionChangePct: number;
  cpiChangePct: number;
}

export function computeConfidence(input: ConfidenceInput): number {
  const { priceChangePct, retentionChangePct, cpiChangePct } = input;

  // Count how many levers are being adjusted
  const leversChanged = [
    Math.abs(priceChangePct) > 0.5,
    Math.abs(retentionChangePct) > 0.5,
    Math.abs(cpiChangePct) > 0.5,
  ].filter(Boolean).length;

  // Larger, single changes = higher confidence (focused bet)
  const maxChange = Math.max(
    Math.abs(priceChangePct),
    Math.abs(retentionChangePct),
    Math.abs(cpiChangePct),
  );

  // Base: 60–85 from lever count (fewer = more certain)
  const baseScore = 85 - leversChanged * 8;
  // Bonus: bigger single change adds up to +10 (clear signal)
  const magnitudeBonus = Math.min(10, maxChange / 3);
  const raw = baseScore + magnitudeBonus;

  return Math.round(Math.min(95, Math.max(60, raw)));
}
