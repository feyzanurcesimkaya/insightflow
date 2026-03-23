'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SCENARIO_TYPE_OPTIONS } from '@/config/scenario-type-options';
import { dashboardPathForScenario } from '@/lib/dashboard-path';
import { getScenarioFormDefaults, getScenarioFormFieldStrings } from '@/lib/scenario-defaults';
import { createScenarioId } from '@/lib/scenario-id';
import { scenarioFromPercentForm } from '@/lib/scenario-query';
import { generateScenarioName } from '@/lib/scenario-display';
import type { Scenario, ScenarioType } from '@/types/scenario';
import { cn } from '@/lib/utils';

type Mode = 'quick' | 'advanced';

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-800';

const labelClass = 'mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400';

export interface CreateScenarioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the scenario before navigation (e.g. persist to localStorage). */
  onScenarioCreated?: (scenario: Scenario) => void;
  /** When opening from a quick-start card, pre-select this vertical (quick mode + defaults). */
  initialQuickType?: ScenarioType;
}

export function CreateScenarioModal({
  open,
  onOpenChange,
  onScenarioCreated,
  initialQuickType,
}: CreateScenarioModalProps) {
  const router = useRouter();
  const [mode, setMode] = React.useState<Mode>('quick');
  const [quickType, setQuickType] = React.useState<ScenarioType>('food');
  const [advancedType, setAdvancedType] = React.useState<ScenarioType>('food');

  const initial = getScenarioFormFieldStrings('food');
  const [monthlyUsers, setMonthlyUsers] = React.useState(initial.monthlyUsers);
  const [activationPct, setActivationPct] = React.useState(initial.activationPct);
  const [d1, setD1] = React.useState(initial.d1);
  const [d7, setD7] = React.useState(initial.d7);
  const [d30, setD30] = React.useState(initial.d30);
  const [arpu, setArpu] = React.useState(initial.arpu);
  const [scenarioName, setScenarioName] = React.useState('');

  React.useEffect(() => {
    if (!open) return;
    const type = initialQuickType ?? 'food';
    setScenarioName('');
    setMode('quick');
    setQuickType(type);
    setAdvancedType(type);
    const f = getScenarioFormFieldStrings(type);
    setMonthlyUsers(f.monthlyUsers);
    setActivationPct(f.activationPct);
    setD1(f.d1);
    setD7(f.d7);
    setD30(f.d30);
    setArpu(f.arpu);
  }, [open, initialQuickType]);

  React.useEffect(() => {
    if (mode !== 'quick') return;
    const f = getScenarioFormFieldStrings(quickType);
    setMonthlyUsers(f.monthlyUsers);
    setActivationPct(f.activationPct);
    setD1(f.d1);
    setD7(f.d7);
    setD30(f.d30);
    setArpu(f.arpu);
  }, [mode, quickType]);

  const switchMode = (m: Mode) => {
    if (m === 'advanced') {
      setAdvancedType(quickType);
      const f = getScenarioFormFieldStrings(quickType);
      setMonthlyUsers(f.monthlyUsers);
      setActivationPct(f.activationPct);
      setD1(f.d1);
      setD7(f.d7);
      setD30(f.d30);
      setArpu(f.arpu);
    }
    setMode(m);
  };

  const onAdvancedTypeChange = (value: ScenarioType) => {
    setAdvancedType(value);
    const f = getScenarioFormFieldStrings(value);
    setMonthlyUsers(f.monthlyUsers);
    setActivationPct(f.activationPct);
    setD1(f.d1);
    setD7(f.d7);
    setD30(f.d30);
    setArpu(f.arpu);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const type = mode === 'quick' ? quickType : advancedType;
    const defaults = getScenarioFormDefaults(type);

    const mau = mode === 'quick' ? defaults.monthlyUsers : Number(monthlyUsers);
    const act = mode === 'quick' ? defaults.activationPct : Number(activationPct);
    const r1 = mode === 'quick' ? defaults.d1 : Number(d1);
    const r7 = mode === 'quick' ? defaults.d7 : Number(d7);
    const r30 = mode === 'quick' ? defaults.d30 : Number(d30);
    const arpuVal = mode === 'quick' ? defaults.arpu : Number(arpu);

    const trimmedName = scenarioName.trim().slice(0, 80);
    const rawScenario = scenarioFromPercentForm({
      id: createScenarioId(),
      name: trimmedName || undefined,
      type,
      monthlyUsers: Number.isFinite(mau) ? mau : defaults.monthlyUsers,
      activationPct: Number.isFinite(act) ? act : defaults.activationPct,
      retentionPct: {
        d1: Number.isFinite(r1) ? r1 : defaults.d1,
        d7: Number.isFinite(r7) ? r7 : defaults.d7,
        d30: Number.isFinite(r30) ? r30 : defaults.d30,
      },
      arpu: Number.isFinite(arpuVal) ? arpuVal : defaults.arpu,
    });
    const scenario = trimmedName
      ? rawScenario
      : { ...rawScenario, name: generateScenarioName(rawScenario) };

    onScenarioCreated?.(scenario);
    onOpenChange(false);
    router.push(dashboardPathForScenario(scenario));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg overflow-hidden p-0">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>New case</DialogTitle>
            <DialogDescription className="sr-only">
              Define inputs for a decision case, then open it to see the call, evidence, and optional AI brief.
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 pb-1 pt-0">
            <label htmlFor="scenario-name" className={labelClass}>
              Name <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input
              id="scenario-name"
              name="scenarioName"
              type="text"
              maxLength={80}
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              placeholder="e.g. Q4 baseline, Paid test"
              className={inputClass}
              autoComplete="off"
            />
          </div>

          <div className="px-6 pb-2 pt-1">
            <div
              className="flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-900"
              role="tablist"
              aria-label="Quick or advanced inputs"
            >
              {(['quick', 'advanced'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={cn(
                    'flex-1 rounded-md py-2 text-sm font-medium transition',
                    mode === m
                      ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200',
                  )}
                >
                  {m === 'quick' ? 'Quick' : 'Advanced'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5 px-6 pb-6">
            {mode === 'quick' ? (
              <fieldset className="space-y-2">
                <legend className={labelClass}>Vertical</legend>
                <div className="grid gap-2">
                  {SCENARIO_TYPE_OPTIONS.map(({ value, label, hint }) => (
                    <label
                      key={value}
                      className={cn(
                        'flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-zinc-300 dark:has-[:focus-visible]:ring-zinc-600',
                        quickType === value
                          ? 'border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900/50'
                          : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600',
                      )}
                    >
                      <input
                        type="radio"
                        name="scenario-type"
                        value={value}
                        checked={quickType === value}
                        onChange={() => setQuickType(value)}
                        className="mt-1 h-4 w-4 border-zinc-300 text-zinc-900 focus:ring-zinc-400"
                      />
                      <span>
                        <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">{label}</span>
                        <span className="block text-xs text-zinc-500 dark:text-zinc-400">{hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Defaults mirror the vertical. Tune anything before you open the case.
                </p>
              </fieldset>
            ) : (
              <div className="space-y-4">
                <div>
                  <label htmlFor="adv-type" className={labelClass}>
                    Type
                  </label>
                  <select
                    id="adv-type"
                    name="type"
                    className={inputClass}
                    value={advancedType}
                    onChange={(e) => onAdvancedTypeChange(e.target.value as ScenarioType)}
                  >
                    {SCENARIO_TYPE_OPTIONS.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="mau" className={labelClass}>
                    Monthly users
                  </label>
                  <input
                    id="mau"
                    name="mau"
                    type="number"
                    min={100}
                    step={100}
                    value={monthlyUsers}
                    onChange={(e) => setMonthlyUsers(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="act" className={labelClass}>
                    Activation rate (%)
                  </label>
                  <input
                    id="act"
                    name="act"
                    type="number"
                    min={0}
                    max={100}
                    step={0.1}
                    value={activationPct}
                    onChange={(e) => setActivationPct(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="d1" className={labelClass}>
                      D1 (%)
                    </label>
                    <input
                      id="d1"
                      name="d1"
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={d1}
                      onChange={(e) => setD1(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="d7" className={labelClass}>
                      D7 (%)
                    </label>
                    <input
                      id="d7"
                      name="d7"
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={d7}
                      onChange={(e) => setD7(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="d30" className={labelClass}>
                      D30 (%)
                    </label>
                    <input
                      id="d30"
                      name="d30"
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={d30}
                      onChange={(e) => setD30(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="arpu" className={labelClass}>
                    ARPU ($)
                  </label>
                  <input
                    id="arpu"
                    name="arpu"
                    type="number"
                    min={0}
                    step={0.01}
                    value={arpu}
                    onChange={(e) => setArpu(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="bg-zinc-50/70 dark:bg-zinc-900/30">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Start decision
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
