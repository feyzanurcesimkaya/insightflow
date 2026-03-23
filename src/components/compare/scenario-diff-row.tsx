import type { CompareDeltaTone } from '@/lib/compare-display';
import { COMPARE_SCENARIO_LABEL } from '@/lib/compare-scenario-labels';
import { cn } from '@/lib/utils';

type ScenarioDiffRowProps = {
  label: string;
  description?: string;
  aText: string;
  bText: string;
  deltaText: string;
  deltaTone: CompareDeltaTone;
  aHint?: string;
  bHint?: string;
  deltaHint?: string;
};

const toneClass: Record<CompareDeltaTone, string> = {
  positive: 'text-emerald-700 dark:text-emerald-400',
  negative: 'text-rose-700 dark:text-rose-400',
  neutral: 'text-zinc-600 dark:text-zinc-400',
};

export function ScenarioDiffRow({
  label,
  description,
  aText,
  bText,
  deltaText,
  deltaTone,
  aHint,
  bHint,
  deltaHint,
}: ScenarioDiffRowProps) {
  return (
    <div className="border-b border-zinc-100 py-5 last:border-0 dark:border-zinc-800/80">
      <div className="mb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">{label}</p>
        {description ? (
          <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-500">{description}</p>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            {COMPARE_SCENARIO_LABEL.A}
          </p>
          <p className="mt-1.5 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{aText}</p>
          {aHint ? <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-500">{aHint}</p> : null}
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            {COMPARE_SCENARIO_LABEL.B}
          </p>
          <p className="mt-1.5 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{bText}</p>
          {bHint ? <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-500">{bHint}</p> : null}
        </div>
        <div className="sm:text-right">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">B − A</p>
          <p className={cn('mt-1.5 text-sm font-semibold tabular-nums', toneClass[deltaTone])}>{deltaText}</p>
          {deltaHint ? <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-500 sm:text-right">{deltaHint}</p> : null}
        </div>
      </div>
    </div>
  );
}
