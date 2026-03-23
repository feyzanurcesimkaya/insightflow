'use client';

import { useCallback, useRef, useState } from 'react';

import { generateAnalysis } from '@/lib/ai';
import { MIN_SCENARIO_ANALYSIS_DISPLAY_MS } from '@/lib/scenario-analysis-timing';
import type { DashboardDecisionSummary } from '@/lib/dashboard-decision-summary';
import type { AIAnalysis } from '@/types/analysis';
import type { KPI } from '@/types/kpi';
import type { Scenario } from '@/types/scenario';

export type UseScenarioAnalysisResult = {
  analysis: AIAnalysis | null;
  generatedAt: Date | null;
  runAnalysis: () => void;
  isAnalyzing: boolean;
  resultVersion: number;
};

/**
 * Client-side orchestration for simulated analysis: yields to paint, enforces a minimum loading duration.
 */
export function useScenarioAnalysis(
  scenario: Scenario,
  kpis: KPI,
  decisionSummary: DashboardDecisionSummary,
): UseScenarioAnalysisResult {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [generatedAt, setGeneratedAt] = useState<Date | null>(null);
  const [busy, setBusy] = useState(false);
  const [resultVersion, setResultVersion] = useState(0);
  const requestId = useRef(0);

  const runAnalysis = useCallback(() => {
    const id = ++requestId.current;
    setBusy(true);
    const started = performance.now();

    window.setTimeout(() => {
      if (id !== requestId.current) return;
      const result = generateAnalysis(scenario, kpis, decisionSummary);
      const elapsed = performance.now() - started;
      const wait = Math.max(0, MIN_SCENARIO_ANALYSIS_DISPLAY_MS - elapsed);
      window.setTimeout(() => {
        if (id !== requestId.current) return;
        setAnalysis(result);
        setGeneratedAt(new Date());
        setResultVersion((v) => v + 1);
        setBusy(false);
      }, wait);
    }, 0);
  }, [scenario, kpis, decisionSummary]);

  return { analysis, generatedAt, runAnalysis, isAnalyzing: busy, resultVersion };
}
