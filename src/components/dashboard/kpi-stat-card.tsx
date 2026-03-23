import { cn } from '@/lib/utils';

type KpiStatCardProps = {
  label: string;
  value: string;
  /** Period-over-period change, e.g. +4 or -2 (percent). Shown as small delta indicator. */
  delta?: number;
  /** Short status label, e.g. "Below target", "Stable". Shown when delta is absent. */
  status?: string;
  className?: string;
};

export function KpiStatCard({ label, value, delta, status, className }: KpiStatCardProps) {
  const context = delta !== undefined
    ? `${delta >= 0 ? '+' : ''}${delta}%`
    : status;

  return (
    <div
      className={cn(
        'flex min-h-[4.5rem] flex-col justify-center rounded-lg border border-zinc-200/80 bg-white px-4 py-4',
        'transition-[border-color,box-shadow,transform] duration-150 ease-out',
        'hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_1px_0_rgba(0,0,0,0.03),0_2px_6px_-2px_rgba(0,0,0,0.06)]',
        'dark:border-zinc-800/80 dark:bg-zinc-950 dark:hover:border-zinc-700',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">{label}</p>
        {context ? (
          <span
            className={cn(
              'text-[10px] font-medium tabular-nums',
              delta !== undefined
                ? delta > 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : delta < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-zinc-400 dark:text-zinc-500'
                : 'text-zinc-500 dark:text-zinc-400',
            )}
          >
            {context}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-lg font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
        {value}
      </p>
    </div>
  );
}
