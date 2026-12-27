import type { City } from './cities';
import { getPlaceName } from './location';
import { load, save } from './storage';
import { type Coordinates, fetchForecast, type Forecast } from './weather';

/** One place's weather as last downloaded. Saved, so the app and the widgets share it. */
export type Snapshot = {
  forecast: Forecast;
  name: string | null;
  coordinates: Coordinates;
  fetchedAt: number;
  /** When the phone's position was read. Widgets can only reuse it, so it can be older. */
  locatedAt: number;
};

const STALE_AFTER_MS = 15 * 60 * 1000;
export const isStale = (fetchedAt: number) => Date.now() - fetchedAt > STALE_AFTER_MS;

/** A null city means the phone's current location. */
// Change the version when Snapshot changes shape, so old saved data is ignored.
export const placeKey = (city: City | null) => `snapshot:v3:${city?.id ?? 'current'}`;

export const loadSnapshot = (city: City | null) => load<Snapshot | null>(placeKey(city), null);

/**
 * Downloads a place's weather and saves it. Without a new position, pass the snapshot
 * the coordinates came from.
 */
export const fetchSnapshot = async (
  city: City | null,
  { latitude, longitude }: Coordinates,
  source: Snapshot | null = null,
): Promise<Snapshot> => {
  const coordinates = { latitude, longitude };
  const [forecast, name] = await Promise.all([
    fetchForecast(coordinates),
    city?.name ?? source?.name ?? getPlaceName(coordinates),
  ]);
  const fetchedAt = Date.now();
  const locatedAt = (!city && source?.locatedAt) || fetchedAt;
  const snapshot = { forecast, name, coordinates, fetchedAt, locatedAt };
  await save(placeKey(city), snapshot);
  return snapshot;
};
