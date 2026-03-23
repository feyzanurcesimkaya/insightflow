import { cn } from '@/lib/utils';

type AppPageHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
};

export function AppPageHeader({ eyebrow, title, description, className }: AppPageHeaderProps) {
  return (
    <header className={cn('mb-8', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">{eyebrow}</p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">{title}</h1>
      {description ? (
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-500">{description}</p>
      ) : null}
    </header>
  );
}
