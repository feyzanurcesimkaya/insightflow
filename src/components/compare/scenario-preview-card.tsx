import { cn } from '@/lib/utils';

type ScenarioPreviewCardProps = {
  slotLabel: string;
  name: string;
  meta: string;
  /** When set, this scenario is the modeled recommendation. */
  isWinner?: boolean;
};

export function ScenarioPreviewCard({ slotLabel, name, meta, isWinner }: ScenarioPreviewCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-xl border bg-white px-4 py-4 transition-[border-color,box-shadow,transform] duration-150 ease-out dark:bg-zinc-950',
        'hover:-translate-y-0.5',
        isWinner
          ? 'border-zinc-900 shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:border-zinc-700 hover:shadow-md dark:border-zinc-100 dark:hover:border-zinc-200 dark:hover:shadow-lg'
          : 'border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800/80 dark:hover:border-zinc-700',
      )}
    >
      {isWinner ? (
        <span className="absolute right-3 top-3 rounded-md bg-zinc-900 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-white ring-1 ring-black/5 dark:bg-zinc-100 dark:text-zinc-900 dark:ring-white/10">
          Suggested
        </span>
      ) : null}
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">{slotLabel}</p>
      <p
        className={cn(
          'mt-1.5 text-sm font-semibold leading-snug text-zinc-900 dark:text-zinc-50',
          isWinner && 'pr-20',
        )}
      >
        {name}
      </p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{meta}</p>
    </div>
  );
}
