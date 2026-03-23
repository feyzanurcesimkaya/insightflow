'use client';

import { AIAnalysisPanel } from '@/components/dashboard/ai-analysis-panel';
import { useScenarioAnalysis } from '@/hooks/use-scenario-analysis';
import type { DashboardDecisionSummary } from '@/lib/dashboard-decision-summary';
import type { KPI } from '@/types/kpi';
import type { Scenario } from '@/types/scenario';

type AnalyzeWithAiSectionProps = {
  scenario: Scenario;
  kpis: KPI;
  decisionSummary: DashboardDecisionSummary;
};

export function AnalyzeWithAiSection({ scenario, kpis, decisionSummary }: AnalyzeWithAiSectionProps) {
  const { analysis, generatedAt, runAnalysis, isAnalyzing, resultVersion } =
    useScenarioAnalysis(scenario, kpis, decisionSummary);

  return (
    <AIAnalysisPanel
      analysis={analysis}
      generatedAt={generatedAt}
      onAnalyze={runAnalysis}
      isAnalyzing={isAnalyzing}
      resultVersion={resultVersion}
    />
  );
}
