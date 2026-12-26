import {
  createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState,
} from 'react';
import { AppState } from 'react-native';

import type { City } from '../lib/cities';
import { getCoordinates, getPlaceName, LocationDeniedError } from '../lib/location';
import { load, save } from '../lib/storage';
import { fetchForecast, type Forecast } from '../lib/weather';
import { usePlaces } from './places';

export type Problem = 'location-denied' | 'failed';
type Snapshot = { forecast: Forecast; name: string | null; fetchedAt: number };
type State = { snapshot: Snapshot | null; problem: Problem | null; refreshing: boolean };
type Weather = {
  forecast: Forecast | null;
  /** Name of the place shown. */
  name: string;
  problem: Problem | null;
  refreshing: boolean;
  refresh: () => void;
};

const STALE_AFTER_MS = 15 * 60 * 1000;
const EMPTY: State = { snapshot: null, problem: null, refreshing: false };

// Change the version when Forecast changes shape, so old saved data is ignored.
const placeKey = (city: City | null) => `snapshot:v2:${city?.id ?? 'current'}`;

const WeatherContext = createContext<Weather>({
  forecast: null, name: '', problem: null, refreshing: false, refresh: () => {},
});

export function WeatherProvider({ children }: { children: ReactNode }) {
  const { selected: city } = usePlaces();
  const key = placeKey(city);

  // State is tagged with its place, so one place's weather never shows under another's name.
  const [tagged, setTagged] = useState({ key, state: EMPTY });
  const { snapshot, problem, refreshing } = tagged.key === key ? tagged.state : EMPTY;

  const inFlight = useRef<string | null>(null);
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
      const coordinates = city ?? (await getCoordinates());
      const [forecast, name] = await Promise.all([
        fetchForecast(coordinates),
        city ? city.name : getPlaceName(coordinates),
      ]);
      const next = { forecast, name, fetchedAt: Date.now() };
      save(key, next);
      result = { snapshot: next, problem: null };
    } catch (error) {
      console.warn('Could not refresh the weather', error);
      result = { problem: error instanceof LocationDeniedError ? 'location-denied' : 'failed' };
    }

    // The user may have switched to another place while this one was loading.
    if (inFlight.current !== key) return;
    inFlight.current = null;
    if (result.snapshot) fetched.current = { key, at: result.snapshot.fetchedAt };
    patch({ ...result, refreshing: false });
  }, [city, key, patch]);

  useEffect(() => {
    let active = true;
    const refreshIfStale = () => {
      const age = fetched.current.key === key ? Date.now() - fetched.current.at : Infinity;
      if (age > STALE_AFTER_MS) refresh();
    };

    load<Snapshot | null>(key, null).then((saved) => {
      if (!active) return;
      if (saved) {
        fetched.current = { key, at: saved.fetchedAt };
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
  }, [key, patch, refresh]);

  return (
    <WeatherContext
      value={{
        forecast: snapshot?.forecast ?? null,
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
