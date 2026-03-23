import type { IssuePriority } from '@/types/analysis';

/** Tailwind classes for P0–P3 chips in analysis UI. */
export const ISSUE_PRIORITY_BADGE_CLASS: Record<IssuePriority, string> = {
  P0: 'bg-rose-50 text-rose-800 ring-rose-200/80 dark:bg-rose-950/40 dark:text-rose-200 dark:ring-rose-900/60',
  P1: 'bg-amber-50 text-amber-900 ring-amber-200/80 dark:bg-amber-950/35 dark:text-amber-100 dark:ring-amber-900/50',
  P2: 'bg-zinc-100 text-zinc-800 ring-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-200 dark:ring-zinc-700',
  P3: 'bg-zinc-50 text-zinc-600 ring-zinc-200/80 dark:bg-zinc-900/50 dark:text-zinc-400 dark:ring-zinc-800',
};
