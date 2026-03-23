export type IssuePriority = 'P0' | 'P1' | 'P2' | 'P3';

export interface AnalysisIssue {
  priority: IssuePriority;
  title: string;
  detail?: string;
}

/**
 * Model confidence in [0, 1]. Enforce range at runtime when parsing API/model output.
 */
export type Confidence = number;

export interface ActionItem {
  category: string;
  text: string;
}

export interface AIAnalysis {
  summary: string;
  bottleneck: string;
  issues: AnalysisIssue[];
  causes: string[];
  actions: ActionItem[];
  experiments: string[];
  confidence: Confidence;
}
