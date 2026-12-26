import * as Location from 'expo-location';

import type { Coordinates } from './weather';

export class LocationDeniedError extends Error {}

const TEN_MINUTES = 10 * 60 * 1000;
const TIMEOUT_MS = 15_000;

const currentPosition = async () => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Location timed out')), TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
};

export const getCoordinates = async (): Promise<Coordinates> => {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) throw new LocationDeniedError();

  const recent = await Location.getLastKnownPositionAsync({ maxAge: TEN_MINUTES });
  if (recent) return recent.coords;

  try {
    return (await currentPosition()).coords;
  } catch (error) {
    // Indoors a fresh fix can fail. An older position beats no weather at all.
    const older = await Location.getLastKnownPositionAsync();
    if (older) return older.coords;
    throw error;
  }
};

/** The city name is a nicety, so failing to find it never blocks the forecast. */
export const getPlaceName = async (coordinates: Coordinates): Promise<string | null> => {
  try {
    const [address] = await Location.reverseGeocodeAsync(coordinates);
    return address?.city ?? address?.subregion ?? address?.region ?? null;
  } catch {
    return null;
  }
};
