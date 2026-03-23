'use client';

import { useEffect, useRef, useState } from 'react';

import type { DashboardDecisionSummary } from '@/lib/dashboard-decision-summary';
import { cn } from '@/lib/utils';

type DashboardDecisionBannerProps = {
  summary: DashboardDecisionSummary;
  className?: string;
  /** Called when sticky state changes (for layout adjustments). */
  onStuckChange?: (stuck: boolean) => void;
};

const confidenceStyles = {
  High: 'bg-zinc-200/80 text-zinc-800 dark:bg-zinc-700/40 dark:text-zinc-200',
  Medium: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400',
  Low: 'bg-zinc-50 text-zinc-500 dark:bg-zinc-800/40 dark:text-zinc-500',
} as const;

const confidenceLabels = {
  High: 'Signal: High',
  Medium: 'Signal: Medium',
  Low: 'Signal: Low',
} as const;

const impactLabels = {
  positive: 'Assessment: Positive',
  neutral: 'Assessment: Neutral',
  risk: 'Assessment: Cautious',
} as const;

const impactStyles = {
  positive: 'text-emerald-600 dark:text-emerald-400',
  neutral: 'text-zinc-500 dark:text-zinc-400',
  risk: 'text-amber-600 dark:text-amber-400',
} as const;

const STUCK_THRESHOLD = 72; // Banner top hits this when sticky

export function DashboardDecisionBanner({ summary, className, onStuckChange }: DashboardDecisionBannerProps) {
  const ref = useRef<HTMLElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const check = () => {
      const rect = el.getBoundingClientRect();
      const stuck = rect.top <= STUCK_THRESHOLD;
      setIsStuck((prev) => {
        if (prev !== stuck) onStuckChange?.(stuck);
        return stuck;
      });
    };

    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [onStuckChange]);

  return (
    <section
      ref={ref}
      className={cn(
        'sticky z-20 rounded-xl border-2 border-zinc-200/90 border-l-4 border-l-zinc-900 shadow-sm transition-[padding,box-shadow,background-color] duration-200 ease-out',
        'sm:px-8 dark:border-zinc-800/90 dark:border-l-zinc-100',
        'top-2',
        isStuck
          ? 'bg-white/95 px-5 py-3 shadow-md backdrop-blur-sm sm:px-6 dark:bg-zinc-900/90'
          : 'bg-white px-6 py-8 sm:py-10 dark:bg-zinc-900/40',
        className,
      )}
      aria-labelledby="dashboard-decision-heading"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          Decision
        </p>
        <span
          className={cn(
            'cursor-help rounded px-2 py-0.5 text-[11px] font-medium',
            confidenceStyles[summary.confidence],
          )}
          title={summary.confidenceReason}
        >
          {confidenceLabels[summary.confidence]}
        </span>
        {!isStuck && (
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
            Input clarity
          </span>
        )}
      </div>
      <div
        id="dashboard-decision-heading"
        className={cn(
          'mt-3 font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 transition-[margin,font-size] duration-200',
          isStuck ? 'text-base sm:text-lg leading-snug' : 'mt-4 text-xl sm:text-2xl leading-relaxed',
        )}
      >
        {summary.summary.split('\n').filter(Boolean).map((line, i) => (
          <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p>
        ))}
      </div>
      {!isStuck && (
        <p
          className={cn(
            'mt-1.5 text-[11px] font-medium',
            impactStyles[summary.impact],
          )}
        >
          {impactLabels[summary.impact]}
        </p>
      )}
      {!isStuck ? (
        <div className="mt-6 flex flex-col gap-5 border-t border-zinc-200/80 pt-5 dark:border-zinc-700/60">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
              Why this matters
            </p>
            <p className="text-[13px] leading-snug text-zinc-700 dark:text-zinc-300">
              {summary.whyItMatters}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
              Risk
            </p>
            <p className="text-[13px] leading-snug text-zinc-600 dark:text-zinc-400">
              {summary.risk}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
              Trade-off
            </p>
            <p className="text-[13px] leading-snug text-zinc-500 dark:text-zinc-500">
              {summary.tradeoff}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
