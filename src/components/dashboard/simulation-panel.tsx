'use client';

import { useMemo, useState } from 'react';

import { ExplanationPanel } from '@/components/dashboard/explanation-panel';
import { DashboardSection } from '@/components/dashboard/dashboard-section';
import { productSurface } from '@/lib/ui/product-surface';
import { computeConfidence } from '@/engines/confidenceEngine';
import { runDecision } from '@/engines/decisionEngine';
import { runInsights } from '@/engines/insightEngine';
import { runSimulation } from '@/engines/simulationEngine';
import { cn } from '@/lib/utils';
import type { Scenario } from '@/types/scenario';
import type { ScenarioKPIResult } from '@/lib/scenario-generator';

type SimulationPanelProps = {
  scenario: Scenario;
  kpis: ScenarioKPIResult;
};

const SLIDER_RANGE = { min: -20, max: 20 };
const DEFAULT_CPI = 3; // $3 CPI when not in model

function SliderRow({
  label,
  value,
  onChange,
  suffix = '%',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label className="text-[12px] font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
        <span className="text-[11px] tabular-nums text-zinc-500 dark:text-zinc-500">
          {value > 0 ? '+' : ''}{value}{suffix}
        </span>
      </div>
      <input
        type="range"
        min={SLIDER_RANGE.min}
        max={SLIDER_RANGE.max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 dark:bg-zinc-700 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-zinc-900 [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 dark:[&::-webkit-slider-thumb]:bg-zinc-100"
        aria-label={`${label} adjustment`}
      />
    </div>
  );
}

export function SimulationPanel({ scenario, kpis }: SimulationPanelProps) {
  const [priceChangePct, setPriceChangePct] = useState(0);
  const [retentionChangePct, setRetentionChangePct] = useState(0);
  const [cpiChangePct, setCpiChangePct] = useState(0);

  const cpi = DEFAULT_CPI;

  const { decision, insights } = useMemo(() => {
    const sim = runSimulation({
      retentionD1: kpis.retentionRates.d1,
      retentionD7: kpis.retentionRates.d7,
      arpu: kpis.arpu,
      cpi,
      priceChangePct,
      retentionChangePct,
      cpiChangePct,
      mau: kpis.mau,
    });
    const dec = runDecision({
      simulation: sim,
      priceChangePct,
      retentionChangePct,
      cpiChangePct,
    });
    const newCpi = cpi * (1 + cpiChangePct / 100);
    const ins = runInsights({
      simulation: sim,
      cpi,
      newCpi,
      priceChangePct,
      retentionChangePct,
      cpiChangePct,
    });
    return { decision: dec, insights: ins.insights };
  }, [
    kpis.retentionRates.d1,
    kpis.retentionRates.d7,
    kpis.arpu,
    kpis.mau,
    priceChangePct,
    retentionChangePct,
    cpiChangePct,
  ]);

  const confidence = useMemo(
    () =>
      computeConfidence({
        priceChangePct,
        retentionChangePct,
        cpiChangePct,
      }),
    [priceChangePct, retentionChangePct, cpiChangePct],
  );

  const hasChanges =
    priceChangePct !== 0 || retentionChangePct !== 0 || cpiChangePct !== 0;

  return (
    <DashboardSection
      title="Decision simulation"
      description="Adjust levers to see projected impact. Recommendation updates in real time."
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div
          className={cn(
            'rounded-xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-950',
            'transition-[border-color,box-shadow,transform] duration-150 ease-out',
          )}
        >
          <p className={productSurface.sectionEyebrow}>Adjust levers</p>
          <div className="mt-4 space-y-5">
            <SliderRow
              label="Price change"
              value={priceChangePct}
              onChange={setPriceChangePct}
            />
            <SliderRow
              label="Retention change"
              value={retentionChangePct}
              onChange={setRetentionChangePct}
            />
            <SliderRow
              label="CPI change"
              value={cpiChangePct}
              onChange={setCpiChangePct}
            />
          </div>
          {!hasChanges && (
            <p className="mt-4 text-[11px] text-zinc-400 dark:text-zinc-500">
              Move sliders to simulate changes
            </p>
          )}
        </div>

        <div className="sm:col-span-2 space-y-4">
          {hasChanges ? (
            <>
              {insights.length > 0 && (
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-200">
                    Insights
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {insights.map((insight, i) => (
                      <li
                        key={i}
                        className="text-[13px] leading-relaxed text-amber-900 dark:text-amber-100"
                      >
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <ExplanationPanel
                recommendation={decision.recommendation}
                confidence={confidence}
                explanation={decision.explanation}
              />
            </>
          ) : (
            <div
              className={cn(
                'rounded-xl border border-dashed border-zinc-200/80 bg-zinc-50/50 p-8 text-center dark:border-zinc-700/60 dark:bg-zinc-900/20',
              )}
            >
              <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Recommendation appears here
              </p>
              <p className="mt-1 text-[12px] text-zinc-500 dark:text-zinc-500">
                Move the sliders to simulate price, retention, or CPI changes
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardSection>
  );
}
