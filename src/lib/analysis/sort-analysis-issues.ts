import type { AnalysisIssue, IssuePriority } from '@/types/analysis';

const PRIORITY_ORDER: IssuePriority[] = ['P0', 'P1', 'P2', 'P3'];

export function sortAnalysisIssuesByPriority(issues: AnalysisIssue[]): AnalysisIssue[] {
  return [...issues].sort(
    (a, b) => PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority),
  );
}
