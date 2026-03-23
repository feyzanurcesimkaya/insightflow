import { formatPercent } from '@/lib/format';
import { normalizeRetentionRates } from '@/lib/normalize-retention-rates';
import type { KPI } from '@/types/kpi';
import type { RetentionRates, Scenario } from '@/types/scenario';

export type DecisionConfidence = 'High' | 'Medium' | 'Low';

export type DecisionImpact = 'positive' | 'neutral' | 'risk';

export type DashboardTheme = 'd7_weak' | 'cliff' | 'conversion' | 'stickiness' | 'balanced';

export type DashboardDecisionSummary = {
  /** Theme that drove this decision (used to align brief). */
  theme: DashboardTheme;
  /** 1–2 sentences: what to do next, strategic. */
  summary: string;
  /** Decision impact indicator: positive, neutral, or risk. */
  impact: DecisionImpact;
  /** Trade-off: punchy, minimal words. */
  tradeoff: string;
  /** Business impact—why this decision matters. */
  whyItMatters: string;
  /** Confidence based on signal clarity. */
  confidence: DecisionConfidence;
  /** Reasoning behind confidence level (shown on hover/expand). */
  confidenceReason: string;
  /** One-line risk note. */
  risk: string;
  /** Supporting bullets (optional). */
  reasons: string[];
};

function pickTheme(scenario: Scenario, kpis: KPI, r: RetentionRates, dauMau: number): DashboardTheme {
  const cliffRatio = r.d1 > 0.1 ? r.d7 / Math.max(r.d1, 1e-6) : 1;

  if (r.d7 < 0.14) return 'd7_weak';
  if (cliffRatio < 0.42 && r.d1 >= 0.14) return 'cliff';
  if (kpis.conversionRate < 0.065) return 'conversion';
  if (dauMau < 0.1 && kpis.mau >= 500) return 'stickiness';
  if (scenario.activationRate > 0 && scenario.activationRate < 0.35 && kpis.conversionRate < 0.1) {
    return 'conversion';
  }
  return 'balanced';
}

function impactFromConfidence(c: DecisionConfidence): DecisionImpact {
  return c === 'High' ? 'positive' : c === 'Low' ? 'risk' : 'neutral';
}

function copyForTheme(theme: DashboardTheme, kpis: KPI, r: RetentionRates, dauMau: number): Omit<DashboardDecisionSummary, 'impact'> {
  const conv = formatPercent(kpis.conversionRate, 1);
  const d1 = formatPercent(r.d1, 0);
  const d7 = formatPercent(r.d7, 0);
  const d30 = formatPercent(r.d30, 0);
  const stickiness = formatPercent(dauMau, 0);

  switch (theme) {
    case 'd7_weak':
      return {
        theme,
        summary:
          dauMau < 0.12
            ? `Do not scale acquisition.\nFix D7 retention first.\nAt ${d7}, new spend buys users who do not compound.`
            : `Do not scale acquisition.\nFix D7 retention first.\nCurrent churn prevents sustainable growth.`,
        tradeoff: `Scaling now buys churn, not compounding.`,
        whyItMatters: `Impacts CAC payback and LTV efficiency.`,
        confidence: r.d7 < 0.1 ? 'High' : r.d7 < 0.14 ? 'Medium' : 'Low',
        confidenceReason:
          r.d7 < 0.1
            ? 'Strong retention signal and clear drop-off pattern.'
            : r.d7 < 0.14
              ? 'Retention signal clear; D7 below healthy threshold.'
              : 'D7 marginal; additional context recommended.',
        risk: 'If retention assumptions change, this decision may shift.',
        reasons: [
          `D7 is ${d7}. At that level, new spend mostly buys users who do not compound.`,
          dauMau < 0.12
            ? `DAU/MAU is ${stickiness}; tighten the first-week loop before you chase channel scale.`
            : `Hold paid scale until D7 has an owner, a target, and a weekly read.`,
        ],
      };
    case 'cliff': {
      const cliffRatio = r.d1 > 0.1 ? r.d7 / Math.max(r.d1, 1e-6) : 1;
      return {
        theme,
        summary: `Do not scale.\nFix the D1→D7 drop first.\nYou lose ${d1} → ${d7} between day one and day seven.\nVolume amplifies that leak.`,
        tradeoff: `Volume amplifies the leak.`,
        whyItMatters: `Limits scalable growth and inflates acquisition cost.`,
        confidence: cliffRatio < 0.35 ? 'High' : 'Medium',
        confidenceReason:
          cliffRatio < 0.35
            ? 'Sharp D1→D7 drop; consistent drop-off pattern.'
            : 'Moderate cliff; pattern visible but less extreme.',
        risk: 'If D1→D7 curve changes materially, re-evaluate.',
        reasons: [
          `You lose ${d1} → ${d7} between day one and day seven. Volume amplifies that leak.`,
          `Ship one concrete second-session reason, then re-test acquisition. Not the reverse.`,
        ],
      };
    }
    case 'conversion':
      return {
        theme,
        summary: `Do not push top-of-funnel harder.\nClarify value-to-revenue first.\nMonetized share is ${conv}.\nMore traffic will not fix a fuzzy path to paid.`,
        tradeoff: `Traffic won't fix conversion.`,
        whyItMatters: `Prevents revenue compounding.`,
        confidence: kpis.conversionRate < 0.05 ? 'High' : 'Medium',
        confidenceReason:
          kpis.conversionRate < 0.05
            ? 'Strong conversion gap; value-to-revenue path unclear.'
            : 'Conversion signal present; magnitude moderate.',
        risk: 'If value-to-revenue path clarifies, prioritization may change.',
        reasons: [
          `Monetized share is ${conv}; more traffic will not fix a fuzzy path to paid.`,
          `Pair funnel work with a single retention anchor (${d7} D7) so converts actually stay.`,
        ],
      };
    case 'stickiness':
      return {
        theme,
        summary: `Do not widen the funnel.\nEarn repeat use first.\nDAU/MAU is ${stickiness}.\nDepth, not reach, is the cap.`,
        tradeoff: `Reach spreads thin engagement.`,
        whyItMatters: `Limits LTV and inflates acquisition cost.`,
        confidence: dauMau < 0.08 ? 'High' : 'Medium',
        confidenceReason:
          dauMau < 0.08
            ? 'Low stickiness; depth clearly the constraint.'
            : 'Stickiness signal; DAU/MAU below target.',
        risk: 'If engagement depth improves, funnel width becomes viable.',
        reasons: [
          `DAU/MAU is ${stickiness} at ${kpis.mau.toLocaleString()} MAU. Depth, not reach, is the cap.`,
          `Invest in habit and triggers first; acquisition should follow a stickier core.`,
        ],
      };
    case 'balanced':
    default:
      return {
        theme,
        summary: `Pick one north-star for six weeks.\nDefund the rest.\nD7 is ${d7}, conversion ${conv}.\nRun focused bets and force a ranking.`,
        tradeoff: `Budget spread kills learning.`,
        whyItMatters: `Dilutes ROI per dollar spent.`,
        confidence: 'Low',
        confidenceReason: 'No single dominant signal; multiple levers in play.',
        risk: 'Single lever may emerge with more data; reassess in 2–4 weeks.',
        reasons: [
          `D7 is ${d7}, conversion ${conv}; pick one north-star for six weeks and defund the rest.`,
          `Watch ${d30} D30 so short-term wins do not hollow LTV.`,
        ],
      };
  }
}

/** Instant decision read from modeled KPIs (before a full AI brief). */
export function buildDashboardDecisionSummary(scenario: Scenario, kpis: KPI): DashboardDecisionSummary {
  const r = normalizeRetentionRates(kpis.retentionRates);
  const dauMau = kpis.mau > 0 ? kpis.dau / kpis.mau : 0;
  const theme = pickTheme(scenario, kpis, r, dauMau);
  const { summary, tradeoff, whyItMatters, confidence, confidenceReason, risk, reasons } =
    copyForTheme(theme, kpis, r, dauMau);
  return {
    theme,
    summary,
    impact: impactFromConfidence(confidence),
    tradeoff,
    whyItMatters,
    confidence,
    confidenceReason,
    risk,
    reasons: reasons.slice(0, 2),
  };
}
