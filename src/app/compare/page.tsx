import Link from 'next/link';

import { CompareDecisionHero } from '@/components/compare/compare-decision-hero';
import { ScenarioDiffRow } from '@/components/compare/scenario-diff-row';
import { ScenarioPreviewCard } from '@/components/compare/scenario-preview-card';
import { AppPageHeader } from '@/components/layout/app-page-header';
import { SectionHeader } from '@/components/layout/section-header';
import { COMPARE_SCENARIO_LABEL } from '@/lib/compare-scenario-labels';
import { buildComparePageModel } from '@/lib/compare-page-model';
import { productSurface } from '@/lib/ui/product-surface';
import type { SearchParams } from '@/lib/scenario-query';

type ComparePageProps = {
  searchParams: SearchParams;
};

export default function ComparePage({ searchParams }: ComparePageProps) {
  const m = buildComparePageModel(searchParams);
  const { comparison, hero } = m;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <AppPageHeader
        className="mb-8 border-b border-zinc-200/80 pb-8 dark:border-zinc-800/80"
        eyebrow="Compare"
        title="Which decision wins?"
        description={m.headerDescription}
      />

      <CompareDecisionHero
        className="mb-8"
        winnerLabel={m.winnerLabel}
        ctaLine={comparison.ctaLine}
        reason={comparison.reason}
        driver={comparison.driver}
        dashboardHref={hero.dashboardHref}
        alternateDashboardHref={hero.alternateDashboardHref}
        alternateLabel={hero.alternateLabel}
      />

      <p className="mb-1 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Recommended decision
      </p>
      <p className="mb-8 text-[11px] text-zinc-500 dark:text-zinc-500">
        Based on modeled inputs
      </p>

      <section aria-labelledby="compare-cases-heading">
        <h2 id="compare-cases-heading" className="sr-only">
          Cases in this comparison
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <ScenarioPreviewCard
            slotLabel={COMPARE_SCENARIO_LABEL.A}
            name={m.scenarioA.name}
            meta={m.previewMeta.a}
            isWinner={m.winnerPreviewFlags.a}
          />
          <ScenarioPreviewCard
            slotLabel={COMPARE_SCENARIO_LABEL.B}
            name={m.scenarioB.name}
            meta={m.previewMeta.b}
            isWinner={m.winnerPreviewFlags.b}
          />
        </div>
      </section>

      <section className="mt-10" aria-labelledby="compare-metrics-heading">
        <SectionHeader
          id="compare-metrics-heading"
          label="What supports the recommendation"
          description="Inputs that drove the choice. Δ = B − A."
          spacing="compact"
          variant="highlight"
        />
        <div className={productSurface.compareMetricsPanel}>
          {m.metricRows.map((row) => (
            <ScenarioDiffRow
              key={row.label}
              label={row.label}
              description={row.description}
              aText={row.aText}
              bText={row.bText}
              deltaText={row.deltaText}
              deltaTone={row.deltaTone}
              aHint={row.aHint}
              bHint={row.bHint}
              deltaHint={row.deltaHint}
            />
          ))}
        </div>
      </section>

      <p className="mt-8 text-center text-xs text-zinc-500 dark:text-zinc-500">
        Also open:{' '}
        <Link
          href={m.dashboardLinks.aHref}
          className="font-medium text-zinc-700 underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/40 focus-visible:ring-offset-2 focus-visible:rounded-sm dark:text-zinc-300 dark:focus-visible:ring-zinc-500/40"
        >
          {COMPARE_SCENARIO_LABEL.A}
        </Link>
        {' · '}
        <Link
          href={m.dashboardLinks.bHref}
          className="font-medium text-zinc-700 underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/40 focus-visible:ring-offset-2 focus-visible:rounded-sm dark:text-zinc-300 dark:focus-visible:ring-zinc-500/40"
        >
          {COMPARE_SCENARIO_LABEL.B}
        </Link>
      </p>
    </main>
  );
}
