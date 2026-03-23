'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

const linkClass =
  'relative text-sm font-medium text-zinc-600 transition-colors duration-150 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/40 focus-visible:ring-offset-2 dark:text-zinc-400 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-500/40';

const activeClass =
  'text-zinc-900 dark:text-zinc-100 after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-[2px] after:rounded-full after:bg-zinc-900 after:content-[""] dark:after:bg-zinc-100';

export function AppNav() {
  const pathname = usePathname();
  const isWorkspace = pathname === '/';
  const isCompare = pathname === '/compare';

  return (
    <header className="border-b border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-5xl items-center gap-8 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link href="/" className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            InsightFlow
          </Link>
          <span className="hidden text-[11px] font-medium text-zinc-400 sm:inline dark:text-zinc-500">
            Product decision platform
          </span>
        </div>
        <nav className="flex items-center gap-5" aria-label="Primary navigation">
          <Link href="/" className={cn(linkClass, isWorkspace && activeClass)}>
            Workspace
          </Link>
          <Link href="/compare" className={cn(linkClass, isCompare && activeClass)}>
            Compare decisions
          </Link>
        </nav>
      </div>
    </header>
  );
}
