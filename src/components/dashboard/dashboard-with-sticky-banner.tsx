'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { AnalyzeWithAiSection } from '@/components/dashboard/analyze-with-ai-section';
import { DashboardDecisionBanner } from '@/components/dashboard/dashboard-decision-banner';
import { DashboardSection } from '@/components/dashboard/dashboard-section';
import { DauLineChart } from '@/components/dashboard/dau-line-chart';
import { KpiStatCard } from '@/components/dashboard/kpi-stat-card';
import { SimulationPanel } from '@/components/dashboard/simulation-panel';
import type { DashboardKpiTile } from '@/lib/dashboard-page-model';
import type { DashboardDecisionSummary } from '@/lib/dashboard-decision-summary';
import type { DauSeriesPoint, ScenarioKPIResult } from '@/lib/scenario-generator';
import { productSurface } from '@/lib/ui/product-surface';
import { cn } from '@/lib/utils';
import type { Scenario } from '@/types/scenario';

type DashboardWithStickyBannerProps = {
  decisionSummary: DashboardDecisionSummary;
  scenario: Scenario;
  kpis: ScenarioKPIResult;
  kpiTiles: DashboardKpiTile[];
  dauSeries: DauSeriesPoint[];
};

function FadeInSection({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && setVisible(true),
      { threshold: 0.06 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        'transition-[opacity,transform] duration-300 ease-out',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function DashboardWithStickyBanner({
  decisionSummary,
  scenario,
  kpis,
  kpiTiles,
  dauSeries,
}: DashboardWithStickyBannerProps) {
  const [stickyBelow, setStickyBelow] = useState(false);

  const handleStuckChange = useCallback((stuck: boolean) => {
    setStickyBelow(stuck);
  }, []);

  return (
    <>
      <DashboardDecisionBanner
        summary={decisionSummary}
        className="mb-10"
        onStuckChange={handleStuckChange}
      />
      <div
        className={cn(
          'transition-[top] duration-200 ease-out',
          stickyBelow && 'sticky top-[5.5rem]',
        )}
      >
        <FadeInSection className="mt-2">
          <DashboardSection
            title="Decision brief"
            description="Operational detail for the decision above. Same recommendation, more specific—generate and copy when ready."
          >
            <AnalyzeWithAiSection
              scenario={scenario}
              kpis={kpis}
              decisionSummary={decisionSummary}
            />
          </DashboardSection>
        </FadeInSection>

        <FadeInSection className="mt-14">
          <DashboardSection
            title="KPIs"
            description="Use these to validate the decision."
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
              {kpiTiles.map((tile) => (
                <KpiStatCard
                  key={tile.label}
                  label={tile.label}
                  value={tile.value}
                  delta={tile.delta}
                  status={tile.status}
                />
              ))}
            </div>
          </DashboardSection>
        </FadeInSection>

        <FadeInSection className="mt-12">
          <SimulationPanel scenario={scenario} kpis={kpis} />
        </FadeInSection>

        <FadeInSection className="mt-12">
          <DashboardSection
            title="If unchanged, this is your trajectory"
            subtitle="This is what happens if you do nothing."
            description="Projected usage over 90 days—no interventions."
          >
            <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
              Based on current retention and conversion
            </p>
            <div className={productSurface.interactiveChartShell}>
              <DauLineChart series={dauSeries} />
            </div>
          </DashboardSection>
        </FadeInSection>
      </div>
    </>
  );
}
