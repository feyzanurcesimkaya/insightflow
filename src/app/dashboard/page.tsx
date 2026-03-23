import { AppPageHeader } from '@/components/layout/app-page-header';
import { DashboardWithStickyBanner } from '@/components/dashboard/dashboard-with-sticky-banner';
import { buildDashboardPageModel } from '@/lib/dashboard-page-model';
import type { SearchParams } from '@/lib/scenario-query';

type DashboardPageProps = {
  searchParams: SearchParams;
};

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  const model = buildDashboardPageModel(searchParams);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <AppPageHeader
        className="mb-6"
        eyebrow="Case"
        title={model.headerTitle}
        description={model.scenario.name}
      />

      <DashboardWithStickyBanner
        decisionSummary={model.decisionSummary}
        scenario={model.scenario}
        kpis={model.kpis}
        kpiTiles={model.kpiTiles}
        dauSeries={model.dauSeries}
      />
    </main>
  );
}
