'use client';

import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { sortAnalysisIssuesByPriority } from '@/lib/analysis/sort-analysis-issues';
import { ISSUE_PRIORITY_BADGE_CLASS } from '@/lib/ui/issue-priority-styles';
import { productSurface } from '@/lib/ui/product-surface';
import type { AIAnalysis } from '@/types/analysis';
import { cn } from '@/lib/utils';

function formatGeneratedAt(date: Date): string {
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

function formatBriefForCopy(analysis: AIAnalysis, generatedAt: Date | null): string {
  const parts = [
    'Decision Brief',
    ...(generatedAt ? [`Generated at: ${formatGeneratedAt(generatedAt)}`, ''] : ['']),
    'SUMMARY',
    analysis.summary,
    '',
    'BOTTLENECK',
    analysis.bottleneck,
    '',
    'ACTIONS',
    ...analysis.actions.map((a, i) => `${i + 1}. ${typeof a === 'string' ? a : a.text}`),
    '',
    'EXPERIMENTS',
    ...analysis.experiments,
  ];
  return parts.join('\n');
}

const surfaceCard = productSurface.interactiveCard;

const skeletonBar = 'rounded-md bg-zinc-200/70 dark:bg-zinc-800/80';

function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn('animate-pulse', skeletonBar, className)} aria-hidden />;
}

function AnalysisSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className={cn(surfaceCard, 'space-y-3')}>
        <SkeletonBlock className="h-3 w-28" />
        <SkeletonBlock className="h-4 w-full max-w-xl" />
        <SkeletonBlock className="h-4 w-full max-w-lg" />
        <div className="flex justify-end pt-2">
          <SkeletonBlock className="h-8 w-16" />
        </div>
      </div>
      <div className={cn(surfaceCard, 'space-y-3')}>
        <SkeletonBlock className="h-3 w-36" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-4/5" />
      </div>
      <div className={cn(surfaceCard, 'space-y-2')}>
        <SkeletonBlock className="h-3 w-40" />
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-10 w-full" />
      </div>
      <div className={cn(surfaceCard, 'space-y-2')}>
        <SkeletonBlock className="h-3 w-28" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-11/12" />
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className={productSurface.sectionEyebrow}>{children}</p>;
}

function SectionTransition({ children }: { children: ReactNode }) {
  return (
    <p className="border-t border-zinc-200/60 pt-4 text-[11px] font-medium leading-relaxed text-zinc-400 dark:border-zinc-700/60 dark:text-zinc-500">
      {children}
    </p>
  );
}

export interface AIAnalysisPanelProps {
  analysis: AIAnalysis | null;
  generatedAt?: Date | null;
  onAnalyze: () => void;
  isAnalyzing?: boolean;
  /** Incremented when a new result arrives; replays the enter animation. */
  resultVersion?: number;
}

export function AIAnalysisPanel({
  analysis,
  generatedAt = null,
  onAnalyze,
  isAnalyzing = false,
  resultVersion = 0,
}: AIAnalysisPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyBrief = useCallback(() => {
    if (!analysis) return;
    const text = formatBriefForCopy(analysis, generatedAt);
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [analysis, generatedAt]);

  return (
    <div className="space-y-0">
      <Card
        className={cn(
          'flex flex-col gap-4 border-b border-zinc-200/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-zinc-800/80',
          analysis ? 'rounded-b-none' : 'rounded-xl',
        )}
      >
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Decision brief
          </h2>
          <p className="mt-0.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-500">
            Operational detail for the decision above. Same recommendation, more specific.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {analysis ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleCopyBrief}
              className="h-10 px-4"
            >
              {copied ? 'Copied ✓' : 'Copy brief'}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="primary"
            onClick={onAnalyze}
            disabled={isAnalyzing}
            aria-busy={isAnalyzing}
            className="h-10 px-4"
            title="Generate a structured decision brief"
          >
            {isAnalyzing ? 'Generating…' : 'Generate decision brief (AI)'}
          </Button>
        </div>
      </Card>

      {isAnalyzing ? (
        <div className="space-y-3" role="status" aria-live="polite">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-500">Analyzing scenario…</p>
          <AnalysisSkeleton />
        </div>
      ) : !analysis ? (
        <div
          className={cn(
            surfaceCard,
            'border-dashed border-zinc-200/90 bg-zinc-50/30 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/20',
          )}
        >
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">No brief yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-500">
            Click &quot;Generate decision brief (AI)&quot; for summary, bottleneck, actions, and experiments.
          </p>
        </div>
      ) : (
        <div
          key={resultVersion}
          className="analysis-fade-in space-y-5 rounded-b-xl border border-zinc-200/80 border-t-0 bg-zinc-50/40 px-5 py-6 dark:border-zinc-800/80 dark:bg-zinc-900/30 sm:px-6"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Decision Brief
            </h3>
            {generatedAt ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Generated at: {formatGeneratedAt(generatedAt)}
              </p>
            ) : null}
          </div>
          <SectionTransition>What this means in practice</SectionTransition>
          <article className={surfaceCard}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <SectionLabel>Summary</SectionLabel>
                <div className="mt-3 space-y-2">
                  {analysis.summary.split('\n').filter(Boolean).map((line, i) => (
                    <p key={i} className="text-[15px] font-medium leading-loose text-zinc-900 dark:text-zinc-100">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
              <div className="shrink-0 text-right sm:pt-0.5">
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {(() => {
                    const c = analysis.confidence;
                    const level = c >= 0.7 ? 'High' : c >= 0.55 ? 'Medium' : 'Low';
                    return `Recommendation: ${level}`;
                  })()}
                </p>
                <p className="mt-0.5 max-w-[11rem] text-right text-[11px] leading-snug text-zinc-400 dark:text-zinc-500 sm:max-w-none">
                  Narrative strength
                </p>
              </div>
            </div>
          </article>

          <article
            className={cn(
              surfaceCard,
              'border-l-[3px] border-l-zinc-900 pl-[calc(1.25rem-3px)] dark:border-l-zinc-100',
            )}
          >
                <SectionLabel>Primary bottleneck</SectionLabel>
            <div className="mt-3 space-y-2">
              {analysis.bottleneck.split('\n').filter(Boolean).map((line, i) => (
                <p key={i} className="text-[15px] leading-loose text-zinc-800 dark:text-zinc-200">
                  {line}
                </p>
              ))}
            </div>
            <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">Fix this first. Everything else follows.</p>
          </article>

          <details className="group rounded-xl border border-zinc-200/80 bg-zinc-50/40 transition-[border-color] open:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-900/20 dark:open:border-zinc-700">
            <summary className="cursor-pointer list-none rounded-lg px-5 py-3.5 text-sm font-medium text-zinc-700 outline-none transition-[color] duration-150 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:text-zinc-300 dark:ring-offset-zinc-950 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500/50 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-2">
                <span>Context and evidence</span>
                <span className="text-xs font-normal tabular-nums text-zinc-400 dark:text-zinc-500">
                  {analysis.issues.length} issues · {analysis.causes.length} causes
                </span>
              </span>
            </summary>
            <div className="border-t border-zinc-200/80 px-5 pb-5 pt-4 dark:border-zinc-800/80">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                Issues
              </p>
              <ul className="mt-3 space-y-2">
                {sortAnalysisIssuesByPriority(analysis.issues).map((issue) => (
                  <li
                    key={`${issue.priority}-${issue.title}`}
                    className="flex gap-3 rounded-lg border border-zinc-200/60 bg-white px-3 py-2.5 dark:border-zinc-800/60 dark:bg-zinc-950/80"
                  >
                    <span
                      className={cn(
                        'inline-flex h-6 shrink-0 items-center rounded px-1.5 text-[11px] font-bold ring-1 ring-inset',
                        ISSUE_PRIORITY_BADGE_CLASS[issue.priority],
                      )}
                    >
                      {issue.priority}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{issue.title}</p>
                      {issue.detail ? (
                        <p className="mt-0.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{issue.detail}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                Likely causes
              </p>
              <ul className="mt-3 space-y-1.5">
                {analysis.causes.map((cause) => (
                  <li key={cause} className="flex gap-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" aria-hidden />
                    <span>{cause}</span>
                  </li>
                ))}
              </ul>
            </div>
          </details>

          <SectionTransition>How to act on this</SectionTransition>
          <article className={surfaceCard}>
                <SectionLabel>Actions</SectionLabel>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">Specific, actionable. Ordered by impact.</p>
            <ol className="mt-4 space-y-2">
              {analysis.actions.map((action, i) => {
                const text = typeof action === 'string' ? action : action.text;
                const category = typeof action === 'string' ? null : action.category;
                return (
                  <li
                    key={text}
                    className="flex gap-3 rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2.5 transition-[border-color,background-color] duration-150 ease-out hover:border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800/60 dark:bg-zinc-900/30 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/50"
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-[11px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      {category ? (
                        <span className="mb-1 block text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                          {category}
                        </span>
                      ) : null}
                      <span className="block pt-0.5 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                        {text}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </article>

          <SectionTransition>Validate or kill the hypothesis</SectionTransition>
          <article className={surfaceCard}>
            <SectionLabel>Experiments</SectionLabel>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">Testable ideas that prove or kill the hypothesis.</p>
            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {analysis.experiments.map((exp) => (
                <li
                  key={exp}
                  className="py-3.5 text-sm leading-relaxed text-zinc-800 first:pt-0 last:pb-0 dark:text-zinc-200"
                >
                  {exp}
                </li>
              ))}
            </ul>
          </article>
        </div>
      )}
    </div>
  );
}
