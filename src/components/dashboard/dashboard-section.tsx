import type { ReactNode } from 'react';

import { productSurface } from '@/lib/ui/product-surface';
import { cn } from '@/lib/utils';

type DashboardSectionProps = {
  id?: string;
  title: string;
  /** Optional secondary line under the title (small, muted). */
  subtitle?: string;
  description?: string;
  className?: string;
  children: ReactNode;
};

export function DashboardSection({ id, title, subtitle, description, className, children }: DashboardSectionProps) {
  return (
    <section id={id} className={cn(className)}>
      <header className="mb-4">
        <h2 className={productSurface.sectionEyebrow}>{title}</h2>
        {subtitle ? (
          <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{subtitle}</p>
        ) : null}
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-500">{description}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}
