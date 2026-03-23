import { productSurface } from '@/lib/ui/product-surface';
import { cn } from '@/lib/utils';

export type SectionSpacing = 'compact' | 'default' | 'loose';

const spacingClasses: Record<SectionSpacing, string> = {
  compact: 'mb-4 max-w-xl',
  default: 'mb-6 max-w-xl',
  loose: 'mb-8 max-w-2xl',
};

export type SectionHeaderVariant = 'default' | 'highlight';

const variantClasses = {
  default: {
    label: productSurface.sectionEyebrow,
    description: 'mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-500',
  },
  highlight: {
    label: 'text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-200',
    description: 'mt-2 text-sm font-medium leading-relaxed text-zinc-700 dark:text-zinc-200',
  },
};

const highlightWrapperClass =
  'border-l-2 border-l-zinc-300 bg-zinc-50/30 pl-4 dark:border-l-zinc-500 dark:bg-zinc-800/25';

export type SectionHeaderProps = {
  id: string;
  label: string;
  description: React.ReactNode;
  /** Optional action (e.g. button) aligned right on desktop. */
  action?: React.ReactNode;
  /** Spacing size. Default: 'default'. */
  spacing?: SectionSpacing;
  /** Visual weight. Use 'highlight' for important sections like Decision. */
  variant?: SectionHeaderVariant;
  className?: string;
};

/** Reusable section header for workspace, dashboard, and compare pages. */
export function SectionHeader({
  id,
  label,
  description,
  action,
  spacing = 'default',
  variant = 'default',
  className,
}: SectionHeaderProps) {
  const hasAction = action != null;
  const styles = variantClasses[variant];

  return (
    <div
      className={cn(
        spacingClasses[spacing],
        hasAction && 'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4',
        variant === 'highlight' && highlightWrapperClass,
        className,
      )}
    >
      <div className="min-w-0">
        <h2 id={id} className={styles.label}>
          {label}
        </h2>
        <p className={cn(styles.description)}>{description}</p>
      </div>
      {hasAction ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
