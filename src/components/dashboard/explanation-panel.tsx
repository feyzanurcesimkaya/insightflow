'use client';

import { productSurface } from '@/lib/ui/product-surface';
import { cn } from '@/lib/utils';

export interface ExplanationPanelProps {
  recommendation: string;
  confidence: number;
  explanation: string;
  className?: string;
}

export function ExplanationPanel({
  recommendation,
  confidence,
  explanation,
  className,
}: ExplanationPanelProps) {
  const confidenceLevel =
    confidence >= 85 ? 'High' : confidence >= 75 ? 'Medium' : 'Low';
  const confidenceColor =
    confidence >= 85
      ? 'text-emerald-600 dark:text-emerald-400'
      : confidence >= 75
        ? 'text-zinc-700 dark:text-zinc-300'
        : 'text-zinc-500 dark:text-zinc-500';

  return (
    <div
      className={cn(
        productSurface.interactiveCard,
        'transition-[border-color,box-shadow,transform] duration-150 ease-out',
        className,
      )}
    >
      <p className={productSurface.sectionEyebrow}>Recommendation</p>
      <p className="mt-2 text-[15px] font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
        {recommendation}
      </p>
      <div className="mt-4 flex items-center gap-3">
        <span
          className={cn(
            'text-[11px] font-medium tabular-nums',
            confidenceColor,
          )}
        >
          Confidence: {confidence}%
        </span>
        <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
          {confidenceLevel}
        </span>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
        {explanation}
      </p>
    </div>
  );
}
