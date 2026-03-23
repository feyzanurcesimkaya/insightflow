'use client';

import Link from 'next/link';
import { useState } from 'react';

import { CreateScenarioModal } from '@/components/workspace/create-scenario-modal';
import { SectionHeader } from '@/components/layout/section-header';
import { AnimateInView } from '@/components/ui/animate-in-view';
import { Button } from '@/components/ui/button';
import { SCENARIO_TYPE_OPTIONS } from '@/config/scenario-type-options';
import { dashboardPathForScenario } from '@/lib/dashboard-path';
import { formatCompactUsers } from '@/lib/format';
import { scenarioListTitle } from '@/lib/scenario-display';
import { TYPE_LABEL } from '@/lib/scenario-defaults';
import { productSurface } from '@/lib/ui/product-surface';
import { cn } from '@/lib/utils';
import { useSavedScenarios } from '@/hooks/use-saved-scenarios';
import type { ScenarioType } from '@/types/scenario';

const quickStartBadge: Record<ScenarioType, string> = {
  food: 'FD',
  fintech: 'FI',
  game: 'GM',
};

function RecentListSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-live="polite" aria-label="Loading saved cases">
      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden
          className="h-[4.5rem] animate-pulse rounded-xl border border-zinc-100 bg-zinc-100/60 dark:border-zinc-800/80 dark:bg-zinc-900/40"
        />
      ))}
    </div>
  );
}

export function WorkspacePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalQuickType, setModalQuickType] = useState<ScenarioType | undefined>(undefined);
  const { entries, hydrated, saveScenario, removeScenario } = useSavedScenarios();

  const openCustomScenario = () => {
    setModalQuickType(undefined);
    setModalOpen(true);
  };

  const openQuickStart = (type: ScenarioType) => {
    setModalQuickType(type);
    setModalOpen(true);
  };

  const handleModalOpenChange = (next: boolean) => {
    setModalOpen(next);
    if (!next) setModalQuickType(undefined);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Hero — primary entry */}
      <header className="max-w-2xl">
        <p className={productSurface.sectionEyebrow}>Workspace</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
          Know what to do next.{' '}
          <span className="font-medium text-zinc-500 dark:text-zinc-400">Not just what&apos;s happening.</span>
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-500 dark:text-zinc-500">
          Create or open a scenario to see the Decision Summary and KPIs. Run AI analysis when you need a bottleneck,
          actions, and test ideas. Evidence stays underneath.
        </p>
        <p className="mt-2 text-[11px] text-zinc-400 dark:text-zinc-500">
          From metrics to decisions in seconds.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Button type="button" variant="primary" className="h-10 px-5" onClick={openCustomScenario}>
            Start a decision
          </Button>
          <p className="text-sm text-zinc-500 dark:text-zinc-500 sm:ml-1">
            <button
              type="button"
              onClick={openCustomScenario}
              className="font-medium text-zinc-800 underline-offset-4 hover:underline dark:text-zinc-200"
            >
              Build your own scenario
            </button>
            <span className="mx-2 text-zinc-300 dark:text-zinc-600" aria-hidden>
              ·
            </span>
            <Link
              href="/compare"
              className="font-medium text-zinc-800 underline-offset-4 hover:underline dark:text-zinc-200"
            >
              Compare decisions
            </Link>
          </p>
        </div>
      </header>

      {/* Quick start — intentional templates */}
      <AnimateInView>
      <section className="mt-16 sm:mt-20" aria-labelledby="quick-start-heading">
        <SectionHeader
          id="quick-start-heading"
          label="Quick start"
          description="Start with defensible defaults. Adjust, then start your decision."
        />
        <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
          Recommended starting point
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {SCENARIO_TYPE_OPTIONS.map(({ value, label, hint }) => (
            <button
              key={value}
              type="button"
              onClick={() => openQuickStart(value)}
              className={cn(
                'group relative flex flex-col rounded-2xl border border-zinc-200/90 bg-white p-6 text-left transition-[border-color,box-shadow,transform] duration-150 ease-out',
                'hover:scale-[1.01] hover:border-zinc-400/80 hover:shadow-[0_1px_0_rgba(0,0,0,0.03),0_8px_24px_-8px_rgba(0,0,0,0.08)]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-50',
                'dark:border-zinc-800/90 dark:bg-zinc-950 dark:hover:border-zinc-500 dark:focus-visible:ring-zinc-500/50 dark:focus-visible:ring-offset-zinc-950',
              )}
            >
              <span
                className={cn(
                  'inline-flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-300/90 bg-zinc-100 text-[13px] font-bold uppercase tracking-tight text-zinc-800',
                  'transition-colors group-hover:border-zinc-400 group-hover:bg-zinc-200 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:group-hover:border-zinc-500 dark:group-hover:bg-zinc-700',
                )}
                aria-hidden
              >
                {quickStartBadge[value]}
              </span>
              <span className="mt-5 block text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {label}
              </span>
              <span className="mt-1.5 block text-sm leading-snug text-zinc-500 dark:text-zinc-400">{hint}</span>
              <span className="mt-6 flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors group-hover:text-zinc-800 dark:text-zinc-500 dark:group-hover:text-zinc-200">
                Start decision
                <span className="translate-x-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden>
                  →
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
      </AnimateInView>

      {/* Recent — saved runs */}
      <AnimateInView>
      <section className="mt-16 sm:mt-20" aria-labelledby="saved-cases-heading">
        <SectionHeader
          id="saved-cases-heading"
          label="Saved cases"
          description={
            hydrated && entries.length > 0
              ? `${entries.length} in this browser. Pick up where you left off.`
              : 'Saved cases land here. One tap back into the call and brief.'
          }
        />

        {!hydrated ? (
          <RecentListSkeleton />
        ) : entries.length === 0 ? (
          <div
            className={cn(
              'rounded-2xl border border-dashed border-zinc-200/90 bg-gradient-to-b from-zinc-50/80 to-transparent px-8 py-14 text-center dark:border-zinc-800/80 dark:from-zinc-900/40 dark:to-transparent',
            )}
          >
            <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
              No decisions yet.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-500">
              Start one and see what to do next.
            </p>
            <Button type="button" variant="primary" className="mt-6 h-10 px-5" onClick={() => openQuickStart('food')}>
              Start with Food delivery
            </Button>
            <p className="mt-3">
              <button
                type="button"
                onClick={openCustomScenario}
                className="text-sm font-medium text-zinc-600 underline-offset-4 hover:underline dark:text-zinc-400"
              >
                Or define custom inputs
              </button>
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {entries.map(({ id, savedAt, scenario }) => {
              const title = scenarioListTitle(scenario);
              const meta = `${TYPE_LABEL[scenario.type]} · ${formatCompactUsers(scenario.monthlyUsers)} MAU`;
              const savedLabel = new Date(savedAt).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              });

              return (
                <li
                  key={id}
                  className={cn(
                    'rounded-xl border border-zinc-200/80 bg-white transition-[border-color,box-shadow] duration-150 ease-out',
                    'hover:border-zinc-400/80 hover:shadow-[0_1px_2px_-1px_rgba(0,0,0,0.05),0_2px_8px_-2px_rgba(0,0,0,0.06)]',
                    'dark:border-zinc-800/80 dark:bg-zinc-950 dark:hover:border-zinc-500 dark:hover:shadow-[0_1px_2px_-1px_rgba(0,0,0,0.2)]',
                  )}
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                    <Link
                      href={dashboardPathForScenario(scenario)}
                      className="group/link min-w-0 flex-1 rounded-lg outline-none ring-zinc-400 ring-offset-2 ring-offset-white focus-visible:ring-2 dark:ring-offset-zinc-950"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block text-[15px] font-semibold tracking-tight text-zinc-900 group-hover/link:text-zinc-700 dark:text-zinc-50 dark:group-hover/link:text-zinc-200">
                            {title}
                          </span>
                          <span className="mt-1 block text-xs font-medium text-zinc-500 dark:text-zinc-500">
                            {meta}
                          </span>
                          <span className="mt-1 block text-xs text-zinc-400 dark:text-zinc-600">
                            Saved {savedLabel}
                          </span>
                        </span>
                        <span
                          className="mt-0.5 shrink-0 text-zinc-400 transition-transform duration-200 group-hover/link:translate-x-0.5 dark:text-zinc-600"
                          aria-hidden
                        >
                          →
                        </span>
                      </span>
                    </Link>
                    <div className="flex shrink-0 items-center gap-2 border-t border-zinc-100 pt-4 sm:border-t-0 sm:pt-0 dark:border-zinc-800/80">
                      <Link
                        href={dashboardPathForScenario(scenario)}
                        className={cn(
                          'inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200/90 bg-white px-4 text-[13px] font-medium text-zinc-800 shadow-sm transition-colors',
                          'hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                          'dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-500/50 dark:focus-visible:ring-offset-zinc-950',
                        )}
                        >
                        Open decision
                      </Link>
                      <button
                        type="button"
                        className={cn(
                          'inline-flex h-9 items-center justify-center rounded-lg px-3 text-[13px] font-medium text-zinc-500 transition-colors',
                          'hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
                          'dark:hover:bg-zinc-900 dark:hover:text-zinc-300 dark:focus-visible:ring-zinc-500/40 dark:focus-visible:ring-offset-zinc-950',
                        )}
                        onClick={() => removeScenario(id)}
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      </AnimateInView>

      <CreateScenarioModal
        open={modalOpen}
        onOpenChange={handleModalOpenChange}
        onScenarioCreated={saveScenario}
        initialQuickType={modalQuickType}
      />
    </main>
  );
}
