import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { load, save } from '../lib/storage';
import type { ClockFormat } from '../lib/time';
import type { Dual } from '../lib/units';
import type { Appearance, Design } from '../theme';

export type Preferences = {
  design: Design;
  appearance: Appearance;
  unitOrder: 'imperial' | 'metric';
  clockFormat: ClockFormat;
};

const KEY = 'preferences';
const DEFAULTS: Preferences = {
  design: 'matchday',
  appearance: 'system',
  unitOrder: 'imperial',
  clockFormat: '12h',
};

export const loadPreferences = async (): Promise<Preferences> => ({
  ...DEFAULTS,
  ...(await load<Partial<Preferences>>(KEY, {})),
});

const PreferencesContext = createContext<
  Preferences & { update: (change: Partial<Preferences>) => void }
>({ ...DEFAULTS, update: () => {} });

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences | null>(null);

  useEffect(() => {
    loadPreferences().then(setPreferences);
  }, []);

  // Wait for the saved choice, so the units do not visibly swap places on launch.
  if (!preferences) return null;

  const update = (change: Partial<Preferences>) => {
    const next = { ...preferences, ...change };
    setPreferences(next);
    save(KEY, next);
  };
  return <PreferencesContext value={{ ...preferences, update }}>{children}</PreferencesContext>;
}

export const usePreferences = () => useContext(PreferencesContext);

/** Returns a function that puts both formatted values in the given order. */
export const orderedBy =
  (unitOrder: Preferences['unitOrder']) =>
  ({ imperial, metric }: Dual): [string, string] =>
    unitOrder === 'imperial' ? [imperial, metric] : [metric, imperial];

/** The same, in the order the user chose. */
export const useOrdered = () => orderedBy(usePreferences().unitOrder);
