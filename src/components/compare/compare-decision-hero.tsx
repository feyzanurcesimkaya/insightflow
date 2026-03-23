import Link from 'next/link';

import { COMPARISON_DRIVER_LABEL, type ComparisonWinDriver } from '@/lib/comparison';
import { productSurface } from '@/lib/ui/product-surface';
import { cn } from '@/lib/utils';

type CompareDecisionHeroProps = {
  winnerLabel: string;
  ctaLine: string;
  reason: string;
  driver: ComparisonWinDriver;
  dashboardHref: string;
  /** Second scenario dashboard when `driver === 'tie'`. */
  alternateDashboardHref?: string;
  alternateLabel?: string;
  className?: string;
};

export function CompareDecisionHero({
  winnerLabel,
  ctaLine,
  reason,
  driver,
  dashboardHref,
  alternateDashboardHref,
  alternateLabel,
  className,
}: CompareDecisionHeroProps) {
  const isTie = driver === 'tie';

  return (
    <section
      className={cn(
        'rounded-xl border border-zinc-200/80 border-l-[3px] border-l-zinc-900 bg-zinc-50/70 px-5 py-6 sm:px-6 sm:py-7',
        'dark:border-zinc-800/80 dark:border-l-zinc-100 dark:bg-zinc-900/30',
        className,
      )}
      aria-labelledby="compare-decision-heading"
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className={productSurface.sectionEyebrow}>Decision</p>
        <span className="rounded-md border border-zinc-200/90 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
          {COMPARISON_DRIVER_LABEL[driver]}
        </span>
      </div>
      <h2
        id="compare-decision-heading"
        className="mt-3 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50"
      >
        {isTie ? 'No clear modeled winner' : winnerLabel}
      </h2>
      <p className="mt-2 text-[15px] font-medium leading-snug text-zinc-800 dark:text-zinc-200">{ctaLine}</p>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{reason}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {isTie && alternateDashboardHref && alternateLabel ? (
          <>
            <Link
              href={dashboardHref}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200/90 bg-white px-4 text-[13px] font-medium text-zinc-900 transition-colors duration-150 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-500/50"
            >
              Open {winnerLabel}
            </Link>
            <Link
              href={alternateDashboardHref}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200/90 bg-white px-4 text-[13px] font-medium text-zinc-900 transition-colors duration-150 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-500/50"
            >
              Open {alternateLabel}
            </Link>
          </>
        ) : (
          <Link
            href={dashboardHref}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-5 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white dark:focus-visible:ring-zinc-500/50"
          >
            View recommended decision
          </Link>
        )}
      </div>
    </section>
  );
}
