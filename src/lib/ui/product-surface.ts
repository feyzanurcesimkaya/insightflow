/**
 * Shared Tailwind class strings for product chrome (dashboard, compare, analysis).
 * Keeps surfaces visually aligned without coupling components to each other.
 */
export const productSurface = {
  sectionEyebrow:
    'text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400',

  interactiveCard: [
    'rounded-xl border border-zinc-200/80 bg-white p-5 transition-[border-color,box-shadow,transform] duration-150 ease-out',
    'hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_1px_0_rgba(0,0,0,0.04),0_2px_8px_-2px_rgba(0,0,0,0.08)]',
    'dark:border-zinc-800/80 dark:bg-zinc-950 dark:hover:border-zinc-700',
  ].join(' '),

  interactiveChartShell: [
    'rounded-xl border border-zinc-200/80 bg-white p-5 transition-[border-color,box-shadow,transform] duration-150 ease-out',
    'hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_1px_0_rgba(0,0,0,0.04),0_2px_8px_-2px_rgba(0,0,0,0.08)]',
    'sm:p-6 dark:border-zinc-800/80 dark:bg-zinc-950 dark:hover:border-zinc-700',
  ].join(' '),

  compareMetricsPanel:
    'rounded-xl border border-zinc-200/80 bg-white px-5 py-1 dark:border-zinc-800/80 dark:bg-zinc-950 sm:px-6',
} as const;
