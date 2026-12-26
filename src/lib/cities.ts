import type { Coordinates } from './weather';

export type City = Coordinates & {
  id: number;
  name: string;
  /** State or region, and country: tells London, England from London, Ontario. */
  area: string;
};

type ApiCity = Coordinates & {
  id: number;
  name: string;
  feature_code?: string;
  admin1?: string;
  country?: string;
};

const MAX_RESULTS = 10;

export const parseCities = (results: ApiCity[] = []): City[] => {
  // Airports, capes and so on match too. Keep them, but after actual towns.
  const isTown = (city: ApiCity) => city.feature_code?.startsWith('PPL') ?? false;
  return [...results.filter(isTown), ...results.filter((city) => !isTown(city))]
    .slice(0, MAX_RESULTS)
    .map(({ id, name, latitude, longitude, admin1, country }) => ({
      id,
      name,
      latitude,
      longitude,
      area: [admin1, country].filter((part) => part && part !== name).join(', '),
    }));
};

export const searchCities = async (query: string, signal: AbortSignal): Promise<City[]> => {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=20&language=en&format=json`,
    { signal },
  );
  if (!response.ok) throw new Error(`City search answered ${response.status}`);
  return parseCities((await response.json()).results);
};
