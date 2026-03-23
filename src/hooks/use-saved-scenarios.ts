'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  persistScenarioToSavedList,
  readSavedScenarioEntries,
  removeSavedScenarioEntry,
  type SavedScenarioEntry,
} from '@/lib/saved-scenarios-storage';
import type { Scenario } from '@/types/scenario';

export type UseSavedScenariosResult = {
  entries: SavedScenarioEntry[];
  hydrated: boolean;
  saveScenario: (scenario: Scenario) => void;
  removeScenario: (id: string) => void;
};

export function useSavedScenarios(): UseSavedScenariosResult {
  const [entries, setEntries] = useState<SavedScenarioEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setEntries(readSavedScenarioEntries());
    setHydrated(true);
  }, []);

  const saveScenario = useCallback((scenario: Scenario) => {
    setEntries(persistScenarioToSavedList(scenario));
  }, []);

  const removeScenario = useCallback((id: string) => {
    setEntries(removeSavedScenarioEntry(id));
  }, []);

  return { entries, hydrated, saveScenario, removeScenario };
}
