import { formatCompactUsers, formatPercent } from '@/lib/format';
import { normalizeRetentionRates } from '@/lib/normalize-retention-rates';
import type { DashboardDecisionSummary, DashboardTheme } from '@/lib/dashboard-decision-summary';
import type { AIAnalysis, AnalysisIssue, Confidence } from '@/types/analysis';
import type { KPI } from '@/types/kpi';
import type { RetentionRates, Scenario, ScenarioType } from '@/types/scenario';

type BottleneckTheme = 'retention' | 'activation' | 'monetization' | 'balanced';

type MauBand = 'discovery' | 'growth' | 'scale';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeRatio(x: number): number {
  if (x <= 1) return clamp(x, 0, 1);
  return clamp(x * 0.01, 0, 1);
}

function arpuBenchmark(type: ScenarioType): number {
  switch (type) {
    case 'food':
      return 6;
    case 'game':
      return 8;
    case 'fintech':
      return 18;
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

function verticalNoun(type: ScenarioType): string {
  switch (type) {
    case 'food':
      return 'first completed order';
    case 'game':
      return 'first loop completion';
    case 'fintech':
      return 'first funded / transferred state';
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

function verticalLabel(type: ScenarioType): string {
  switch (type) {
    case 'food':
      return 'food delivery / QSR';
    case 'game':
      return 'games';
    case 'fintech':
      return 'fintech';
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

function mauBand(mau: number): MauBand {
  if (mau < 50_000) return 'discovery';
  if (mau < 150_000) return 'growth';
  return 'scale';
}

function productLabel(scenario: Scenario): string {
  const n = scenario.name?.trim();
  if (n && n.length > 0 && !/^scenario\s*[ab]$/i.test(n)) return n;
  return `${verticalLabel(scenario.type)} portfolio`;
}

/** Higher = worse (0–1). */
function retentionSeverity(r: RetentionRates): number {
  const { d1, d7, d30 } = normalizeRetentionRates(r);
  const d30Gap = clamp(1 - d30 / 0.22, 0, 1);
  const cliff = clamp((d1 - d30) * 1.4, 0, 1);
  return clamp(d30Gap * 0.62 + cliff * 0.38, 0, 1);
}

function activationSeverity(scenario: Scenario, kpis: KPI): number {
  const activation = normalizeRatio(scenario.activationRate);
  const conv = clamp(kpis.conversionRate, 0, 1);
  const funnel = clamp(1 - activation / 0.32, 0, 1);
  const monetizationBridge = clamp(1 - conv / 0.12, 0, 1);
  return clamp(funnel * 0.55 + monetizationBridge * 0.45, 0, 1);
}

function monetizationSeverity(scenario: Scenario): number {
  const bench = arpuBenchmark(scenario.type);
  const arpu = Math.max(0, scenario.arpu);
  return clamp(1 - arpu / bench, 0, 1);
}

function pickTheme(scenario: Scenario, kpis: KPI): BottleneckTheme {
  const r = retentionSeverity(kpis.retentionRates);
  const a = activationSeverity(scenario, kpis);
  const m = monetizationSeverity(scenario);
  const top = Math.max(r, a, m);
  if (top < 0.18) return 'balanced';
  if (r >= a && r >= m) return 'retention';
  if (a >= r && a >= m) return 'activation';
  return 'monetization';
}

/** Margin between strongest and second-strongest constraint. higher = more confidence in a single story. */
function themeWinnerMargin(scenario: Scenario, kpis: KPI): number {
  const r = retentionSeverity(kpis.retentionRates);
  const a = activationSeverity(scenario, kpis);
  const m = monetizationSeverity(scenario);
  const [x, y] = [r, a, m].sort((p, q) => q - p);
  return x - y;
}

/**
 * How much to trust a single-bottleneck narrative: volume, theme sharpness, and edge cases.
 * Not forecast accuracy. diagnostic sharpness given these inputs.
 */
function confidenceFromContext(ctx: StrategyContext, theme: BottleneckTheme): Confidence {
  const mau = Math.max(0, ctx.kpis.mau);
  const volume = clamp(Math.log10(mau + 20) / 7.2, 0, 0.18);
  const margin = themeWinnerMargin(ctx.scenario, ctx.kpis);
  const separation = theme === 'balanced' ? 0 : clamp(margin * 0.45, 0, 0.14);

  let score = 0.56 + volume + separation;

  if (theme === 'balanced') {
    score -= 0.09;
  }

  if (theme === 'monetization' && ctx.arpuGapPct < 10) {
    score -= 0.06;
  }

  if (theme === 'retention' && ctx.cliffD1D7 > 0 && ctx.cliffD7D30 > 0 && Math.abs(ctx.cliffD1D7 - ctx.cliffD7D30) < 0.03) {
    score -= 0.04;
  }

  return clamp(Math.round(score * 100) / 100, 0.52, 0.88);
}

interface StrategyContext {
  theme: BottleneckTheme;
  scenario: Scenario;
  kpis: KPI;
  ret: RetentionRates;
  stickiness: number;
  actRatio: number;
  convRatio: number;
  bench: number;
  arpuGapPct: number;
  cliffD1D7: number;
  cliffD7D30: number;
  band: MauBand;
  label: string;
}

function buildStrategyContext(scenario: Scenario, kpis: KPI, theme: BottleneckTheme): StrategyContext {
  const ret = normalizeRetentionRates(kpis.retentionRates);
  const stickiness = kpis.mau > 0 ? kpis.dau / kpis.mau : 0;
  const bench = arpuBenchmark(scenario.type);
  const arpuGapPct = bench > 0 ? clamp(((bench - scenario.arpu) / bench) * 100, 0, 100) : 0;

  return {
    theme,
    scenario,
    kpis,
    ret,
    stickiness,
    actRatio: normalizeRatio(scenario.activationRate),
    convRatio: clamp(kpis.conversionRate, 0, 1),
    bench,
    arpuGapPct,
    cliffD1D7: ret.d1 - ret.d7,
    cliffD7D30: ret.d7 - ret.d30,
    band: mauBand(kpis.mau),
    label: productLabel(scenario),
  };
}

/** Exactly one primary bottleneck (P0). summary and bottleneck echo it; everything else is supporting. */
interface CorePin {
  p0Title: string;
  p0Detail: string;
  summary: string;
  bottleneck: string;
}

function retentionCorePin(ctx: StrategyContext): CorePin {
  const { ret, kpis, scenario, label, stickiness } = ctx;
  const d1d7 = Math.max(0, ret.d1 - ret.d7);
  const d7d30 = Math.max(0, ret.d7 - ret.d30);

  if (d1d7 >= d7d30 && d1d7 > 0.07) {
    return {
      p0Title: `D7 retention (${formatPercent(ret.d7, 0)}) is the primary bottleneck`,
      p0Detail: `Users are not forming a repeat-usage habit: ${formatPercent(d1d7, 0)} points fall off from D1 to D7. Raising acquisition now scales the churn pool faster than net revenue. CAC buys users who mostly don’t come back.`,
      summary: `Hold acquisition spend.\nFix D7 before you buy more users.\nAt ${formatPercent(ret.d7, 0)} D7 and ${formatPercent(stickiness, 1)} DAU/MAU, growth spend amplifies leakage, not LTV.\nFund one 48h repeat-use path for ${verticalNoun(scenario.type)} first.`,
      bottleneck: `D7 is the constraint on ${label}.\nWithout a reliable second session, ${formatCompactUsers(kpis.mau)} MAU is a revolving door.\nEvery incremental install adds churned users to the denominator and barely moves durable DAU.`,
    };
  }

  if (d7d30 > 0.08) {
    return {
      p0Title: `Week-two retention (D7→D30) is the primary bottleneck`,
      p0Detail: `D7 is ${formatPercent(ret.d7, 0)} but D30 is ${formatPercent(ret.d30, 0)}. ${formatPercent(d7d30, 0)} points evaporate after week one. Users sample the product then disengage. More top-of-funnel just accelerates that pattern at scale.`,
      summary: `Ship one recurring reason to return before funding new campaigns.\nThe gap ${formatPercent(ret.d7, 0)} → ${formatPercent(ret.d30, 0)} is where ${label} loses compounding.\nPick a weekly habit tied to ${verticalLabel(scenario.type)} and measure D30 on one frozen cohort.`,
      bottleneck: `Late-month decay caps growth.\nDAU sits at ${formatCompactUsers(kpis.dau)} on ${formatCompactUsers(kpis.mau)} MAU because the product stops earning the next visit after day ~7.\nAcquisition spend grows MAU while DAU per dollar flatlines.`,
    };
  }

  return {
    p0Title: `D30 (${formatPercent(ret.d30, 0)}) is the primary bottleneck`,
    p0Detail: `Long-horizon retention is too weak for viable LTV at your scale. D1/D7 don’t fix economics if D30 stays soft. Paid growth becomes negative leverage because you’re stacking cohorts that don’t pay back.`,
    summary: `Freeze net-new paid acquisition until D30 moves.\nAt ${formatPercent(ret.d30, 0)} D30, you’re renting MAU.\n${formatPercent(stickiness, 1)} stickiness confirms shallow habit.\nReallocate one squad to a D30-facing loop (core action + notification tied to repeat behavior) with a 6-week cohort read.`,
    bottleneck: `D30 caps ${label}.\nWithout compounding past day 30, ${formatCompactUsers(kpis.mau)} MAU overstates durable reach.\nGrowth teams hit install targets while revenue per acquired user stays capped.`,
  };
}

function activationCorePin(ctx: StrategyContext): CorePin {
  const { actRatio, convRatio, scenario, kpis, ret, label } = ctx;
  const act = formatPercent(actRatio, 0);
  const conv = formatPercent(convRatio, 0);
  const bridgeGap = actRatio > 0.05 ? clamp(actRatio - convRatio, 0, 1) : 0;

  if (bridgeGap > 0.08) {
    return {
      p0Title: `Monetization before value (${act} activated → ${conv} converting) is the primary bottleneck`,
      p0Detail: `Intent shows up (${act}) but wallet doesn’t (${conv}). You’re asking for money or commitment before the first outcome feels real. That caps ARPU per active user and poisons downstream retention because “paid” users never bonded with the product.`,
      summary: `Delay paywall/account friction until after ${verticalNoun(scenario.type)}.\nThe ${act} vs ${conv} gap says tax is too early.\nRedesign one flow so conversion is logged only post-success.\nGate the test on D7 not moving down.`,
      bottleneck: `For ${label}, the leak is activation-to-revenue bridge, not traffic.\n${formatCompactUsers(kpis.mau)} MAU won’t monetize until first success is undeniable.\nRetention at ${formatPercent(ret.d30, 0)} can’t offset users who never reach value.`,
    };
  }

  return {
    p0Title: `First-session activation (${act}) is the primary bottleneck`,
    p0Detail: `Too few new users reach a concrete first success same-day. ${verticalNoun(scenario.type)} is late or gated. That caps every downstream metric: retention optimizes a hollow base, and conversion optimizes a trickle.`,
    summary: `Cut steps to first success before buying reach.\nAt ${act} activation, ${label} hits a revenue ceiling regardless of D30 (${formatPercent(ret.d30, 0)}).\nRun a 10-day removal pass (anything not fraud/legal) and refuse new acquisition creative until same-day success rate moves.`,
    bottleneck: `First-session failure constrains ${label}.\nLow activation means ${formatCompactUsers(kpis.mau)} MAU is mostly users who never experienced the core job.\nScaling spend scales missed conversions and churn, not productive MAU.`,
  };
}

function monetizationCorePin(ctx: StrategyContext): CorePin {
  const { scenario, bench, arpuGapPct, convRatio, stickiness, label } = ctx;
  const conv = formatPercent(convRatio, 0);

  return {
    p0Title: `ARPU ($${scenario.arpu.toFixed(2)} vs ~$${bench} peer band) is the primary bottleneck`,
    p0Detail: `Engagement shows up (${formatPercent(stickiness, 1)} DAU/MAU) but revenue per active user trails the reference by ~${arpuGapPct.toFixed(0)}%. You’re growing usage without growing capture. LTV per engaged user stays thin, so even “good” retention doesn’t fund aggressive acquisition.`,
    summary: `Prioritize one monetization path with D7 guardrails before audience tests.\nSegment payers vs heavy non-payers this week.\nShip a single packaging or paywall-timing change on readiness screens, not traffic.\nKill the test if D7 slips more than agreed.`,
    bottleneck: `Wallet share lags attention for ${label}.\nConversion ${conv} without ARPU lift means pay moments or pricing architecture are wrong.\nMore MAU widens the gap between activity and revenue.`,
  };
}

function balancedCorePin(ctx: StrategyContext): CorePin {
  const { ret, actRatio, stickiness, band, label, kpis } = ctx;
  const act = formatPercent(actRatio, 0);

  if (band === 'discovery') {
    return {
      p0Title: `Unclear north star is the primary bottleneck`,
      p0Detail: `Nothing in ${formatPercent(ret.d30, 0)} D30 / ${act} activation / ${formatPercent(stickiness, 1)} stickiness forces a ruthless tradeoff. Teams ship breadth. At ${formatCompactUsers(kpis.mau)} MAU that burns calendar without compounding learning.`,
      summary: `Write one metric + one segment as the only priority for six weeks.\n${label} looks “fine” in the blend.\nGrowth only appears when you starve the average and fund a falsifiable bet.`,
      bottleneck: `Execution diffuses before the funnel breaks.\nWithout a single declared constraint, ${label} optimizes meetings and output, not marginal growth per dollar.`,
    };
  }

  if (band === 'growth') {
    return {
      p0Title: `Hidden weak segments under blended metrics are the primary bottleneck`,
      p0Detail: `${formatPercent(ret.d30, 0)} D30 and ${formatPercent(stickiness, 1)} stickiness look acceptable in aggregate while one channel or cohort is likely subsidizing another. Good averages fund bad spend.`,
      summary: `Cut the worst quadrant of channel × D7 for 30 days.\nReinvest into the best. ${label} at ${formatCompactUsers(kpis.mau)} MAU is past “spray and pray”.\nMake allocation decisions weekly from a single cohort sheet.`,
      bottleneck: `Blended KPIs lie at this scale.\n${label} risks scaling the wrong users.\nGrowth looks linear while unit economics bifurcate.`,
    };
  }

  return {
    p0Title: `Capital allocation (not a missing metric) is the primary bottleneck`,
    p0Detail: `${formatPercent(ret.d30, 0)} D30, ${act} activation, and ${formatPercent(stickiness, 1)} stickiness won’t move from undifferentiated roadmap work. Only from where the next dollar of eng + marketing lands.`,
    summary: `Publish who you over-invest in and who you starve for one quarter.\n${label} at ${formatCompactUsers(kpis.mau)} MAU needs explicit tradeoffs.\nOtherwise large teams ship median impact.`,
    bottleneck: `Focus is the scarce resource.\nWithout a single bet, ${label} diffuses impact across too many surfaces.\nNo lever gets enough reps to move D30 or ARPU materially.`,
  };
}

function corePin(ctx: StrategyContext): CorePin {
  switch (ctx.theme) {
    case 'retention':
      return retentionCorePin(ctx);
    case 'activation':
      return activationCorePin(ctx);
    case 'monetization':
      return monetizationCorePin(ctx);
    default:
      return balancedCorePin(ctx);
  }
}

/** Map dashboard theme → AI bottleneck theme so brief aligns with banner. */
function dashboardThemeToBottleneck(dashboardTheme: DashboardTheme): BottleneckTheme {
  switch (dashboardTheme) {
    case 'd7_weak':
    case 'cliff':
    case 'stickiness':
      return 'retention';
    case 'conversion':
      return 'activation';
    case 'balanced':
      return 'balanced';
    default:
      return 'balanced';
  }
}

/**
 * Operational restatement of the banner's strategic decision. same recommendation, more specific.
 * Ensures brief never introduces a conflicting primary recommendation.
 */
function operationalBriefSummary(
  dashboardTheme: DashboardTheme,
  ctx: StrategyContext,
): string {
  const { ret, stickiness, convRatio, kpis, scenario } = ctx;
  const d7 = formatPercent(ret.d7, 0);
  const d1 = formatPercent(ret.d1, 0);
  const d30 = formatPercent(ret.d30, 0);
  const conv = formatPercent(convRatio, 1);
  const stick = formatPercent(stickiness, 1);

  switch (dashboardTheme) {
    case 'd7_weak':
      return stickiness < 0.12
        ? `Hold acquisition spend.\nFund one 48h repeat-use path for ${verticalNoun(scenario.type)} first.\nAt ${d7} D7 and ${stick} DAU/MAU, new campaigns amplify leakage, not LTV.\nRun a 6-week cohort read before any additional spend.`
        : `Hold acquisition spend.\nFund one repeat-use path for ${verticalNoun(scenario.type)} before scaling.\nAt ${d7} D7, growth spend buys churn.\nGive D7 an owner, a target, and a weekly read before new campaigns.`;
    case 'cliff':
      return `Hold acquisition.\nShip one concrete second-session reason before re-testing campaigns.\nThe ${d1} → ${d7} D1→D7 drop means volume amplifies the leak.\nDefine the repeat-use path and measure D7, then reassess.`;
    case 'conversion':
      return `Hold funnel spend.\nAt ${conv} monetized, more traffic won't fix the path to paid.\nPair funnel work with a single retention anchor (${d7} D7) so converts actually stay.\nClarify value-to-revenue steps before scaling.`;
    case 'stickiness':
      return `Hold funnel expansion.\nAt ${stick} DAU/MAU on ${formatCompactUsers(kpis.mau)} MAU, depth, not reach, is the cap.\nInvest in habit and triggers first.\nAcquisition should follow a stickier core.\nOne recurring reason to return before any new channels.`;
    case 'balanced':
    default:
      return `Pick one north-star for six weeks and defund the rest.\nAt ${d7} D7 and ${conv} conversion, run focused bets and force a ranking.\nWatch ${d30} D30 so short-term wins do not hollow LTV.`;
  }
}

function buildIssues(ctx: StrategyContext, pin: CorePin): AnalysisIssue[] {
  const { ret, kpis, scenario, theme, stickiness, actRatio, convRatio, label } = ctx;
  const act = formatPercent(actRatio, 0);
  const conv = formatPercent(convRatio, 0);

  const p0: AnalysisIssue = { priority: 'P0', title: pin.p0Title, detail: pin.p0Detail };

  if (theme === 'retention') {
    return [
      p0,
      {
        priority: 'P1',
        title: `Session-2 within 48h is the leading indicator for D7`,
        detail: `Why it matters: users who return within 48h disproportionately convert to D7. Instrument this event before chasing other retention levers.`,
      },
      {
        priority: 'P2',
        title: `Channel × D7 variance (${formatPercent(ret.d7, 0)} median) reveals landing–product mismatch`,
        detail: `Why it matters: sources >15% below median buy churn, not habit. Pause worst performers until landing and promise align.`,
      },
      {
        priority: 'P3',
        title: 'Lifecycle touches must be triggered, not broadcast',
        detail: `Why it matters: blasts to everyone train users to ignore. One session-2-precursor touch outperforms volume.`,
      },
    ];
  }

  if (theme === 'activation') {
    return [
      p0,
      {
        priority: 'P1',
        title: `D30 (${formatPercent(ret.d30, 0)}) is validation only until activation recovers`,
        detail: `Why it matters: retention work on users who never activated optimizes the wrong population. Every point of activation first expands the base that can retain.`,
      },
      {
        priority: 'P2',
        title: 'Creative–product mismatch burns paid activation',
        detail: `Why it matters: for ${verticalLabel(scenario.type)}, a single false promise in the first screen erodes ${act} activation faster than any onboarding tweak fixes.`,
      },
      {
        priority: 'P3',
        title: 'Redefine “activated” as an outcome, not a login',
        detail: `Why it matters: if activation is “opened app,” dashboards look busy while revenue-relevant users never materialize.`,
      },
    ];
  }

  if (theme === 'monetization') {
    return [
      p0,
      {
        priority: 'P1',
        title: `Conversion ${conv} must be split: payer vs engaged non-payer`,
        detail: `Why it matters: blended conversion hides whether the problem is price, packaging, or readiness. Each needs a different surface and roadmap.`,
      },
      {
        priority: 'P2',
        title: `D30 ${formatPercent(ret.d30, 0)} is the kill switch on monetization tests`,
        detail: `Why it matters: ARPU wins that buy revenue with habit loss are net-negative for growth. Pre-register max acceptable D7/D30 drift.`,
      },
      {
        priority: 'P3',
        title: 'Instrument readiness events upstream of checkout',
        detail: `Why it matters: checkout-only funnels confuse payment friction with missing intent. You’ll mis-price product work.`,
      },
    ];
  }

  return [
    p0,
    {
      priority: 'P1',
      title: 'Ship channel × D7 × revenue truth in one artifact',
      detail: `Why it matters: ${label} can’t prioritize without seeing which cells fund the rest. Spreadsheets beat roadmaps this week.`,
    },
    {
      priority: 'P2',
      title: 'Hard cap: three live experiments, each with owner + kill date',
      detail: `Why it matters: parallel sprawl slows learning per dollar. Especially at ${ctx.band} stage where focus beats volume.`,
    },
    {
      priority: 'P3',
      title: `One staged ARPU test ($${scenario.arpu.toFixed(2)} baseline), not a price shock`,
      detail: `Why it matters: holdouts and segment slices limit downside while you learn willingness-to-pay in ${verticalLabel(scenario.type)}.`,
    },
  ];
}

function buildCauses(ctx: StrategyContext, theme: BottleneckTheme): string[] {
  const { ret, scenario, actRatio, convRatio, label } = ctx;

  if (theme === 'retention') {
    return [
      scenario.type === 'food'
        ? `${verticalLabel(scenario.type)}: repeat behavior needs a concrete next order path. ETA trust, basket rebuild, subscription. Discounts don’t substitute for habit.`
        : scenario.type === 'fintech'
          ? `${verticalLabel(scenario.type)}: money “resting” in the product (balance, goal, recurring transfer) drives return; one-off onboarding completion doesn’t.`
          : `${verticalLabel(scenario.type)}: the loop must be legible before session three. Opaque difficulty reads as unfair churn, not engagement.`,
      `The curve shape (D1 ${formatPercent(ret.d1, 0)} → D7 ${formatPercent(ret.d7, 0)} → D30 ${formatPercent(ret.d30, 0)}) points to where the product stops earning the next open.`,
      `Growth math: weak D7/D30 means each acquisition cohort adds mostly non-compounding users. LTV curves flatten even if MAU charts look steep.`,
      `Org: if acquisition is bonused and retention is not, ${label} will keep shipping top-of-funnel until incentives match D7 or D30.`,
    ];
  }

  if (theme === 'activation') {
    return [
      scenario.type === 'food'
        ? `${verticalLabel(scenario.type)}: users churn the funnel when fees/ETA aren’t credible before cart commit. “low intent” is often missing trust signals.`
        : scenario.type === 'fintech'
          ? `${verticalLabel(scenario.type)}: KYC + linking latency is frequently the real activation definition; steps before first money movement are vanity progress.`
          : `${verticalLabel(scenario.type)}: time-to-first-playable beats tutorial length. Hard gates before the core loop masquerade as education.`,
      `At ${formatPercent(actRatio, 0)} activation, the first success event is either buried, undefined in analytics, or sequenced after ${formatPercent(convRatio, 0)} conversion pressure.`,
      `Growth math: low activation caps every downstream funnel multiple. Retention and ARPU optimize a thin slice of installs.`,
    ];
  }

  if (theme === 'monetization') {
    return [
      scenario.type === 'food'
        ? `${verticalLabel(scenario.type)}: margin usually lives in basket, fee structure, or subscription attach. Blunt discounting trains price sensitivity.`
        : scenario.type === 'fintech'
          ? `${verticalLabel(scenario.type)}: take rate and tier value attach to specific events (transfer, float, support). Not a generic “premium” badge.`
          : `${verticalLabel(scenario.type)}: economy design splits whales and casuals; blended ARPU hides a broken payer curve.`,
      `${formatPercent(ctx.stickiness, 1)} DAU/MAU with weak ARPU usually means paywalls sit on high-traffic, low-readiness screens.`,
      `Growth math: without ARPU lift, “good” engagement doesn’t fund CAC. ${label} scales attention faster than revenue per active user.`,
    ];
  }

  return [
    ctx.band === 'discovery'
      ? `${label}: at low MAU, unfocused roadmaps maximize shipped tickets, not learning per week. Falsifiable bets beat feature volume.`
      : ctx.band === 'growth'
        ? `${label}: channel and geo slices diverge materially; the composite user story is already wrong for planning.`
        : `${label}: at high MAU, small negative segments swamp average wins. Allocation error is a growth tax.`,
    `Without one written constraint, ${label} defaults to parallel OKRs. No single team has permission to say no.`,
  ];
}

type ActionItem = { category: string; text: string };
const action = (category: string, text: string): ActionItem => ({ category, text });

function buildActions(ctx: StrategyContext): ActionItem[] {
  const { ret, scenario, theme, kpis, convRatio, actRatio, label } = ctx;

  if (theme === 'retention') {
    return [
      action('Tracking', `1) By Friday: document one "session-2 within 48h" event for ${verticalNoun(scenario.type)} (exact event name in analytics); freeze other retention OKRs for 30 days.`),
      action('Acquisition', `2) Monday: export 8 weeks of installs × channel × D7; pause any source >15% below median D7 (${formatPercent(ret.d7, 0)} as tripwire) until landing + product promise match.`),
      action('Lifecycle', `3) Within 10 days: ship exactly one lifecycle touch triggered only by that session-2 precursor. No broadcast blasts.`),
      action('Org', `4) Weekly: ${label} leadership reviews one D1/D7/D30 chart by source; meetings that skip it get removed from the calendar.`),
    ];
  }

  if (theme === 'activation') {
    return [
      { category: 'Org', text: `1) 48h: map entry → ${verticalNoun(scenario.type)} on a whiteboard; delete every step not legally/fraud-required; owner signs the cut list.` },
      { category: 'Tracking', text: `2) Day 3: instrument each remaining step with agreed event names; daily 15m review of step-to-step drop-off for 7 days.` },
      { category: 'Lifecycle', text: `3) Day 7: launch one A/B: fewer pre-success fields OR paywall after first success; primary: activation; guardrail: D7.` },
      { category: 'Acquisition', text: `4) Day 14: no new acquisition creative until activation moves ≥${actRatio < 0.22 ? '5pp' : '3pp'}; retarget only users who completed step 2 but not success.` },
    ];
  }

  if (theme === 'monetization') {
    return [
      { category: 'Lifecycle', text: `1) This week: build payer vs top-decile engaged-non-payer list (${verticalLabel(scenario.type)}); run 5 qualitative interviews per side. Notes feed one insight doc.` },
      { category: 'Lifecycle', text: `2) Day 10: design ships one packaging sketch (tier names + inclusions only); place paywall on two readiness screens. Nowhere else.` },
      { category: 'Org', text: `3) Before traffic: finance signs max acceptable D7/D30 drop; experiments that breach it stop without debate.` },
      { category: 'Lifecycle', text: `4) Day 21: retire one always-on promo; replace with dormant-payer win-back only; judge ARPU and D7 together.` },
    ];
  }

  return [
    { category: 'Org', text: `1) Monday EOD: one-page memo: ${label} single headline metric for 6 weeks + explicit segment you defund.` },
    { category: 'Acquisition', text: `2) Wednesday: live dashboard channel × D7 × net revenue; first action is 20% budget cut to lowest quadrant for 4 weeks.` },
    { category: 'Org', text: `3) Friday: experiment WIP = 3; each has owner, end date, primary metric; add fourth only by killing one with written retro.` },
    { category: 'Org', text: `4) Next planning cycle: no net-new features unless tied to that headline metric; backlog everything else.` },
  ];
}

function buildExperiments(ctx: StrategyContext): string[] {
  const { scenario, theme, kpis, label } = ctx;

  if (theme === 'retention') {
    return [
      `Timed push (14d): new users only, 50/50 split. Single notification at T+6h after first success vs none. Primary: D7 +≥2pp vs control; stop rule: complaint/unsub rate >120% of baseline for 3 consecutive days.`,
      `Onboarding (21d): 50/50 on first session. “one required repeat action before exit” vs current flow. Primary: % returning D2; secondary: D7. Sample: all new signups; exclude fraud-flagged accounts.`,
      `Acquisition (28d): hold out lowest-historical-D7 channel (full pause) vs −10% spend across all channels. Primary: blended D7; pre-register max CPM/reg spend variance.`,
    ];
  }

  if (theme === 'activation') {
    return [
      `Signup (14d): 50/50. Collect half the fields after first ${verticalNoun(scenario.type)} vs upfront. Population: organic + paid signups. Success: activation +≥4pp; abort: fraud flags or chargebacks +>25% vs control.`,
      `Creative alignment (10d): one paid campaign only. Landing H1 matches first in-app headline verbatim. Success: activation +≥3pp on that campaign at ≤105% CPM vs prior week.`,
      `Paywall (14d): 50/50 by user_id. Paywall after first success vs current. Pre-commit tie-breaker: if activation up but D7 down >1pp, ship delayed paywall variant only.`,
    ];
  }

  if (theme === 'monetization') {
    return [
      `Paywall timing (21d): 50/50 new users. After first success vs after third session. Primary: net ARPU per activated user; abort if D7 falls >1pp vs control for 2 consecutive weekly reads.`,
      `Copy/bundle (14d): tier rename + bullet clarity only (no price change). Success: conversion +≥2pp or ARPU +≥3% with D30 within ±0.5pp.`,
      `Geo price (30d): ±8% in one designated metro vs control; traffic split 50/50 within geo. Success: revenue per user up; guardrail: D30 within ±0.5pp.`,
    ];
  }

  return [
    `Cohort table (14d): automate weekly top/bottom two cells on channel × D7 for ${label}; attach written decision rule before first review (e.g. “cut bottom cell if D7 <X for 2 weeks”).`,
    `WIP (4 weeks): enforce max 3 experiments; to add one, kill one with 1-page retro (hypothesis, result, decision). Compare shipped tests vs prior month.`,
    `Concentration (6 weeks): assign one squad 100% to one high-D7 segment; success predefined as D30 +≥2pp or ARPU +≥5% in-segment only.`,
  ];
}

/**
 * Simulated PM staff memo from scenario + KPIs (no external AI).
 * Copy is written for exec-ready briefs: one constraint, sequenced moves, falsifiable tests.
 *
 * When decisionSummary is provided, the brief is anchored to the banner: same strategic decision,
 * restated in operational terms. The brief never introduces a conflicting primary recommendation.
 */
export function generateAnalysis(
  scenario: Scenario,
  kpis: KPI,
  decisionSummary?: DashboardDecisionSummary,
): AIAnalysis {
  const theme = decisionSummary
    ? dashboardThemeToBottleneck(decisionSummary.theme)
    : pickTheme(scenario, kpis);
  const ctx = buildStrategyContext(scenario, kpis, theme);
  const pin = corePin(ctx);

  const summary =
    decisionSummary
      ? operationalBriefSummary(decisionSummary.theme, ctx)
      : pin.summary;

  return {
    summary,
    bottleneck: pin.bottleneck,
    issues: buildIssues(ctx, pin),
    causes: buildCauses(ctx, theme),
    actions: buildActions(ctx),
    experiments: buildExperiments(ctx),
    confidence: confidenceFromContext(ctx, theme),
  };
}
