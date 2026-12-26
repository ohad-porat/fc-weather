import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { getCoordinates, getPlaceName, LocationDeniedError } from './lib/location';
import { loadSnapshot, saveSnapshot, type Snapshot } from './lib/storage';
import { fetchForecast } from './lib/weather';

export type Problem = 'location-denied' | 'failed';

const STALE_AFTER_MS = 15 * 60 * 1000;

export const useWeather = () => {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const busy = useRef(false);
  const fetchedAt = useRef(0);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    try {
      const coordinates = await getCoordinates();
      const [forecast, place] = await Promise.all([
        fetchForecast(coordinates),
        getPlaceName(coordinates),
      ]);
      const next = { forecast, place, fetchedAt: Date.now() };
      fetchedAt.current = next.fetchedAt;
      setSnapshot(next);
      setProblem(null);
      saveSnapshot(next);
    } catch (error) {
      console.warn('Could not refresh the weather', error);
      setProblem(error instanceof LocationDeniedError ? 'location-denied' : 'failed');
    } finally {
      busy.current = false;
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSnapshot().then((saved) => {
      if (saved) setSnapshot((current) => current ?? saved);
      refresh();
    });

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - fetchedAt.current > STALE_AFTER_MS) refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  return { snapshot, problem, refreshing, refresh };
};
