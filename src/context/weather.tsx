import {
  createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState,
} from 'react';
import { AppState } from 'react-native';

import { getCoordinates, LocationDeniedError } from '../lib/location';
import { fetchSnapshot, isStale, loadSnapshot, placeKey, type Snapshot } from '../lib/snapshot';
import type { Forecast } from '../lib/weather';
import { usePlaces } from './places';

export type Problem = 'location-denied' | 'failed';
type State = { snapshot: Snapshot | null; problem: Problem | null; refreshing: boolean };
type Weather = {
  forecast: Forecast | null;
  snapshot: Snapshot | null;
  /** Name of the place shown. */
  name: string;
  problem: Problem | null;
  refreshing: boolean;
  refresh: () => void;
};

const EMPTY: State = { snapshot: null, problem: null, refreshing: false };

const WeatherContext = createContext<Weather>({
  forecast: null, snapshot: null, name: '', problem: null, refreshing: false, refresh: () => {},
});

export function WeatherProvider({ children }: { children: ReactNode }) {
  const { selected: city } = usePlaces();
  const key = placeKey(city);

  // State is tagged with its place, so one place's weather never shows under another's name.
  const [tagged, setTagged] = useState({ key, state: EMPTY });
  const { snapshot, problem, refreshing } = tagged.key === key ? tagged.state : EMPTY;

  const inFlight = useRef<string | null>(null);
  // Goes by the position's age: a widget may have refreshed the weather of a place since left.
  const fetched = useRef({ key, at: 0 });

  const patch = useCallback(
    (change: Partial<State>) =>
      setTagged((previous) => ({
        key,
        state: { ...(previous.key === key ? previous.state : EMPTY), ...change },
      })),
    [key],
  );

  const refresh = useCallback(async () => {
    if (inFlight.current === key) return;
    inFlight.current = key;
    patch({ refreshing: true });

    let result: Partial<State>;
    try {
      const next = await fetchSnapshot(city, city ?? (await getCoordinates()));
      result = { snapshot: next, problem: null };
    } catch (error) {
      console.warn('Could not refresh the weather', error);
      result = { problem: error instanceof LocationDeniedError ? 'location-denied' : 'failed' };
    }

    // The user may have switched to another place while this one was loading.
    if (inFlight.current !== key) return;
    inFlight.current = null;
    if (result.snapshot) fetched.current = { key, at: result.snapshot.locatedAt };
    patch({ ...result, refreshing: false });
  }, [city, key, patch]);

  useEffect(() => {
    let active = true;
    const refreshIfStale = () => {
      if (fetched.current.key !== key || isStale(fetched.current.at)) refresh();
    };

    loadSnapshot(city).then((saved) => {
      if (!active) return;
      if (saved) {
        fetched.current = { key, at: saved.locatedAt };
        patch({ snapshot: saved });
      }
      refreshIfStale();
    });

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshIfStale();
    });
    return () => {
      active = false;
      inFlight.current = null;
      subscription.remove();
    };
  }, [city, key, patch, refresh]);

  return (
    <WeatherContext
      value={{
        forecast: snapshot?.forecast ?? null,
        snapshot,
        name: city?.name ?? snapshot?.name ?? 'Current location',
        problem,
        refreshing,
        refresh,
      }}
    >
      {children}
    </WeatherContext>
  );
}

export const useWeather = () => useContext(WeatherContext);
