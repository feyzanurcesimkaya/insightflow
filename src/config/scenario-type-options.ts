import type { ScenarioType } from '@/types/scenario';

export const SCENARIO_TYPE_OPTIONS: readonly { value: ScenarioType; label: string; hint: string }[] = [
  { value: 'food', label: 'Food', hint: 'Delivery, QSR, grocery' },
  { value: 'fintech', label: 'Fintech', hint: 'Banking, payments, investing' },
  { value: 'game', label: 'Game', hint: 'Mobile / casual' },
];
